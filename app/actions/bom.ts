"use server"

import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function resolveMaterialPrice(
  materialId: string,
  userState: string | null
): Promise<number | null> {
  const prices = await prisma.materialPrice.findMany({
    where: { materialId },
    orderBy: { createdAt: "desc" },
  })

  if (prices.length === 0) return null

  if (userState) {
    const statePrices = prices.filter((p) => p.state === userState)
    if (statePrices.length > 0) {
      const avg = statePrices.reduce((sum: number, p) => sum + Number(p.unitPrice), 0) / statePrices.length
      return Math.round(avg * 100) / 100
    }
  }

  const avg = prices.reduce((sum: number, p) => sum + Number(p.unitPrice), 0) / prices.length
  return Math.round(avg * 100) / 100
}

export async function addBomItem(projectId: string, formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.findFirst({ where: { id: projectId, clerkUserId: userId } })
  if (!project) throw new Error("Project not found")

  const materialId = formData.get("materialId") as string | null
  const name = formData.get("name") as string
  const quantity = parseFloat(formData.get("quantity") as string)
  const unit = formData.get("unit") as string
  const priceStr = formData.get("unitPrice") as string
  const unitPrice = priceStr ? parseFloat(priceStr) : null

  const count = await prisma.bomItem.count({ where: { projectId } })

  await prisma.bomItem.create({
    data: {
      projectId,
      materialId: materialId || null,
      name,
      quantity,
      unit,
      unitPriceSnapshot: unitPrice,
      isStub: unitPrice === null,
      sortOrder: count,
    },
  })

  revalidatePath(`/projects/${projectId}`)
}

export async function updateBomItem(id: string, projectId: string, formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.findFirst({ where: { id: projectId, clerkUserId: userId } })
  if (!project) throw new Error("Project not found")

  const priceStr = formData.get("unitPrice") as string
  const unitPrice = priceStr ? parseFloat(priceStr) : null

  await prisma.bomItem.update({
    where: { id },
    data: {
      quantity: parseFloat(formData.get("quantity") as string),
      unitPriceSnapshot: unitPrice,
      notes: formData.get("notes") as string || null,
      isStub: unitPrice === null,
    },
  })

  revalidatePath(`/projects/${projectId}`)
}

export async function setBomItemOwned(id: string, projectId: string, isOwned: boolean) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.findFirst({ where: { id: projectId, clerkUserId: userId } })
  if (!project) throw new Error("Project not found")

  await prisma.bomItem.update({
    where: { id },
    data: { isOwned },
  })

  revalidatePath(`/projects/${projectId}`)
}

export async function deleteBomItem(id: string, projectId: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.findFirst({ where: { id: projectId, clerkUserId: userId } })
  if (!project) throw new Error("Project not found")

  await prisma.bomItem.delete({ where: { id } })
  revalidatePath(`/projects/${projectId}`)
}

export async function addAiSuggestedItem(
  projectId: string,
  suggestion: { name: string; category: string; unit: string; reason: string }
) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.findFirst({ where: { id: projectId, clerkUserId: userId } })
  if (!project) throw new Error("Project not found")

  // Try to match to existing catalog material
  const match = await prisma.material.findFirst({
    where: { name: { equals: suggestion.name, mode: "insensitive" } },
  })

  const resolvedPrice = match
    ? await resolveMaterialPrice(match.id, project.locationState)
    : null

  const count = await prisma.bomItem.count({ where: { projectId } })

  await prisma.bomItem.create({
    data: {
      projectId,
      materialId: match?.id ?? null,
      name: suggestion.name,
      quantity: 1,
      unit: match?.unit ?? suggestion.unit,
      unitPriceSnapshot: resolvedPrice,
      isStub: resolvedPrice === null,
      addedByAi: true,
      notes: suggestion.reason,
      sortOrder: count,
    },
  })

  revalidatePath(`/projects/${projectId}`)
}
