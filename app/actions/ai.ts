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
