"use server"

import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function createProject(formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.create({
    data: {
      clerkUserId: userId,
      name: formData.get("name") as string,
      description: formData.get("description") as string || null,
      projectType: formData.get("projectType") as string,
      locationZip: formData.get("locationZip") as string || null,
      locationState: formData.get("locationState") as string || null,
    },
  })

  redirect(`/projects/${project.id}`)
}

export async function updateProject(id: string, formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  await prisma.project.updateMany({
    where: { id, clerkUserId: userId },
    data: {
      name: formData.get("name") as string,
      description: (formData.get("description") as string) || null,
      projectType: formData.get("projectType") as string,
      locationCity: (formData.get("locationCity") as string) || null,
      locationZip: (formData.get("locationZip") as string) || null,
      locationState: (formData.get("locationState") as string) || null,
      status: formData.get("status") as string,
    },
  })

  revalidatePath(`/projects/${id}`)
  redirect(`/projects/${id}`)
}

export async function createProjectWithBom(
  projectData: {
    name: string
    projectType: string
    description: string
    locationCity: string
    locationState: string
    locationZip: string
    dimensionsJson: string
  },
  items: Array<{
    name: string
    category: string
    unit: string
    quantity: number
    isOwned?: boolean
  }>,
  sessionId?: string
): Promise<{ id: string }> {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const project = await prisma.project.create({
    data: {
      clerkUserId: userId,
      name: projectData.name,
      description: projectData.description || null,
      projectType: projectData.projectType,
      locationCity: projectData.locationCity || null,
      locationState: projectData.locationState || null,
      locationZip: projectData.locationZip || null,
      dimensionsJson: projectData.dimensionsJson || null,
      bomItems: {
        create: items.map((item, idx) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          notes: item.category,
          isStub: true,
          isOwned: item.isOwned ?? false,
          addedByAi: true,
          sortOrder: idx,
        })),
      },
    },
  })

  // Back-link this wizard run's AI interactions (clarify + generate) to the
  // new project so the full {inputs → BOM} training record is stitched together.
  if (sessionId) {
    await prisma.aiInteraction.updateMany({
      where: { sessionId, clerkUserId: userId, projectId: null },
      data: { projectId: project.id },
    })
  }

  revalidatePath("/")
  return { id: project.id }
}

export async function deleteProject(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  await prisma.project.deleteMany({ where: { id, clerkUserId: userId } })
  revalidatePath("/")
  redirect("/")
}
