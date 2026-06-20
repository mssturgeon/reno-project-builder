"use server"

import Anthropic from "@anthropic-ai/sdk"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export type AiSuggestion = {
  name: string
  reason: string
  category: string
  unit: string
}

export type GeneratedBomItem = {
  name: string
  category: string
  unit: string
  quantity: number
  reason: string
}

const client = new Anthropic()

export async function checkBom(projectId: string): Promise<AiSuggestion[]> {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.findFirst({
    where: { id: projectId, clerkUserId: userId },
    include: { bomItems: { orderBy: { sortOrder: "asc" } } },
  })
  if (!project) throw new Error("Project not found")

  const bomList = project.bomItems
    .map((item: { quantity: unknown; unit: string; name: string }) => `- ${item.quantity} ${item.unit} of ${item.name}`)
    .join("\n")

  const locationContext = [project.locationState, project.locationZip]
    .filter(Boolean)
    .join(", ")

  const prompt = `You are a home renovation expert helping a homeowner plan a ${project.projectType} project.

Project: "${project.name}"
${project.description ? `Description: ${project.description}` : ""}
${locationContext ? `Location: ${locationContext}` : ""}

Current Bill of Materials:
${bomList || "(empty — no items added yet)"}

Analyze this BOM and identify missing materials, tools, or supplies that are commonly needed for this type of project but not currently listed. Focus on items the homeowner might forget.

Return a JSON object with a single key "suggestions" containing an array of objects. Each object must have:
- "name": the material or item name (string)
- "reason": a brief explanation of why it's needed (string, 1-2 sentences)
- "category": one of: lumber, fasteners, concrete, hardware, finish, tools, safety, landscaping, other (string)
- "unit": the natural unit of measure, e.g. each, bag, lb, linear_ft, sq_ft, gallon (string)

Return at most 10 suggestions. Only suggest things genuinely missing — do not re-suggest items already in the BOM. If the BOM looks complete, return an empty array.

Respond with ONLY valid JSON, no markdown, no explanation outside the JSON.`

  const stream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 4000,
    thinking: { type: "adaptive" },
    messages: [{ role: "user", content: prompt }],
  })

  const message = await stream.finalMessage()

  const textBlock = message.content.find((b) => b.type === "text")
  if (!textBlock || textBlock.type !== "text") return []

  const raw = textBlock.text.trim()
  const jsonStart = raw.indexOf("{")
  const jsonEnd = raw.lastIndexOf("}")
  if (jsonStart === -1 || jsonEnd === -1) return []

  const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1))
  const suggestions: AiSuggestion[] = Array.isArray(parsed?.suggestions)
    ? parsed.suggestions
    : []

  return suggestions
}

function formatDimensionsForPrompt(projectType: string, dimensions: Record<string, string>): string {
  const d = dimensions
  switch (projectType) {
    case "fencing":
      return [
        d.linearFeet && `Total fence length: ${d.linearFeet} linear feet`,
        d.height && `Height: ${d.height} feet`,
        d.gates && `Number of gates: ${d.gates}`,
      ].filter(Boolean).join("\n")
    case "decking": {
      const sqft = d.lengthFt && d.widthFt ? ` (${Number(d.lengthFt) * Number(d.widthFt)} sq ft)` : ""
      return [
        (d.lengthFt || d.widthFt) && `Size: ${d.lengthFt || "?"} ft × ${d.widthFt || "?"} ft${sqft}`,
        d.heightOffGround && `Height off ground: ${d.heightOffGround}`,
        d.includeRailing && `Include railing: ${d.includeRailing}`,
      ].filter(Boolean).join("\n")
    }
    case "shed": {
      const sqft = d.lengthFt && d.widthFt ? ` (${Number(d.lengthFt) * Number(d.widthFt)} sq ft floor)` : ""
      return [
        (d.lengthFt || d.widthFt) && `Size: ${d.lengthFt || "?"} ft × ${d.widthFt || "?"} ft${sqft}`,
        d.wallHeightFt && `Wall height: ${d.wallHeightFt} feet`,
        d.roofStyle && `Roof style: ${d.roofStyle}`,
      ].filter(Boolean).join("\n")
    }
    case "rabbit_hutch":
      return [
        `Size: ${d.lengthFt || "?"} ft × ${d.widthFt || "?"} ft × ${d.heightFt || "?"} ft high`,
        d.levels && `Levels: ${d.levels}`,
      ].filter(Boolean).join("\n")
    case "chicken_coop":
      return [
        d.numBirds && `Number of birds: ${d.numBirds}`,
        d.style && `Style: ${d.style}`,
        d.includeRun && `Include chicken run: ${d.includeRun}`,
      ].filter(Boolean).join("\n")
    case "landscaping": {
      const sqft = d.lengthFt && d.widthFt ? ` (${Number(d.lengthFt) * Number(d.widthFt)} sq ft)` : ""
      return [
        (d.lengthFt || d.widthFt) && `Area: ${d.lengthFt || "?"} ft × ${d.widthFt || "?"} ft${sqft}`,
        d.scopeType && `Scope type: ${d.scopeType}`,
      ].filter(Boolean).join("\n")
    }
    default:
      return Object.entries(d).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n")
  }
}

export type AiQuestion = {
  question: string
  hint?: string
}

export async function getClarifications(params: {
  projectType: string
  name: string
  description: string
  dimensions: Record<string, string>
  materialPreference: string
  isIndoor: boolean
}): Promise<AiQuestion[]> {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const { projectType, name, description, dimensions, materialPreference, isIndoor } = params
  const dimensionText = formatDimensionsForPrompt(projectType, dimensions)

  const prompt = `You are a home renovation expert. A homeowner is planning a ${isIndoor ? "indoor " : ""}${projectType.replace(/_/g, " ")} project and has provided these initial details:

Project: "${name}"
${description ? `Description: ${description}` : ""}
${dimensionText ? `Dimensions:\n${dimensionText}` : ""}
${materialPreference ? `Material preference: ${materialPreference}` : ""}

Before generating a Bill of Materials, identify 3-5 targeted clarifying questions whose answers would meaningfully change what materials or quantities are needed. Skip questions that are already answered above. Focus on things that would change the BOM — construction method, finish preferences, specific hardware choices, code requirements, etc.

Return a JSON object with a single key "questions" containing an array of objects with:
- "question": the clarifying question (string)
- "hint": a brief hint about why this matters for the BOM, or common options to consider (string, optional)

Respond with ONLY valid JSON, no markdown, no text outside the JSON object.`

  const stream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 2000,
    thinking: { type: "adaptive" },
    messages: [{ role: "user", content: prompt }],
  })

  const message = await stream.finalMessage()
  const textBlock = message.content.find((b) => b.type === "text")
  if (!textBlock || textBlock.type !== "text") return []

  const raw = textBlock.text.trim()
  const jsonStart = raw.indexOf("{")
  const jsonEnd = raw.lastIndexOf("}")
  if (jsonStart === -1 || jsonEnd === -1) return []

  try {
    const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1))
    return Array.isArray(parsed?.questions) ? parsed.questions : []
  } catch {
    return []
  }
}

export async function generateBom(params: {
  projectType: string
  name: string
  description: string
  dimensions: Record<string, string>
  materialPreference: string
  isIndoor: boolean
  locality: string
  locationState: string
  locationZip: string
  budgetEstimate: string
  clarifications: Array<{ question: string; answer: string }>
}): Promise<GeneratedBomItem[]> {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const {
    projectType, name, description, dimensions, materialPreference, isIndoor,
    locality, locationState, locationZip, budgetEstimate, clarifications,
  } = params

  const locationParts = [locality, locationState, locationZip].filter(Boolean)
  const locationContext = locationParts.length ? locationParts.join(", ") : null
  const dimensionText = formatDimensionsForPrompt(projectType, dimensions)
  const answeredClarifications = clarifications.filter((c) => c.answer.trim())

  const prompt = `You are a home renovation expert. A homeowner is starting a new ${projectType.replace(/_/g, " ")} project and needs a complete Bill of Materials.

Project: "${name}"
Location type: ${isIndoor ? "INDOOR — use indoor-appropriate materials (SPF/pine unless otherwise specified; no pressure-treated, no weatherproofing)" : "OUTDOOR"}
${description ? `Description: ${description}` : ""}
${dimensionText ? `Dimensions:\n${dimensionText}` : ""}
${materialPreference ? `Material preference: ${materialPreference}` : ""}
${locationContext ? `Location: ${locationContext}` : ""}
${budgetEstimate ? `Budget estimate: $${budgetEstimate}` : ""}
${answeredClarifications.length > 0 ? `\nAdditional details from the homeowner:\n${answeredClarifications.map((c) => `Q: ${c.question}\nA: ${c.answer}`).join("\n\n")}` : ""}

Generate a complete, accurate Bill of Materials with realistic quantities calculated from the dimensions provided. Include everything needed: primary materials, fasteners, hardware, and commonly forgotten items. Only include finish coats, weatherproofing, or concrete if genuinely required for this specific build.

Return a JSON object with a single key "items" containing an array of objects. Each object must have:
- "name": specific material name with size/spec (e.g. "2x12x10 SPF Stringer", "1-5/8\\" Deck Screws 5lb Box") (string)
- "category": one of: lumber, fasteners, concrete, hardware, finish, tools, safety, landscaping, other (string)
- "unit": natural unit of measure — each, bag, lb, linear_ft, sq_ft, gallon, board, roll, box (string)
- "quantity": calculated quantity as a number (number)
- "reason": one sentence explaining why this item is needed (string)

Calculate quantities precisely based on the dimensions. Return 10-25 items covering the full scope of the project. Order from primary structure to finish work.

Respond with ONLY valid JSON, no markdown, no text outside the JSON object.`

  const stream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 8000,
    thinking: { type: "adaptive" },
    messages: [{ role: "user", content: prompt }],
  })

  const message = await stream.finalMessage()

  const textBlock = message.content.find((b) => b.type === "text")
  if (!textBlock || textBlock.type !== "text") return []

  const raw = textBlock.text.trim()
  const jsonStart = raw.indexOf("{")
  const jsonEnd = raw.lastIndexOf("}")
  if (jsonStart === -1 || jsonEnd === -1) return []

  try {
    const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1))
    const items: GeneratedBomItem[] = Array.isArray(parsed?.items) ? parsed.items : []
    return items
  } catch {
    return []
  }
}
