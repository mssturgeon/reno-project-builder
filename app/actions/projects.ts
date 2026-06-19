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
      description: formData.get("description") as string || null,
      projectType: formData.get("projectType") as string,
      locationZip: formData.get("locationZip") as string || null,
      locationState: formData.get("locationState") as string || null,
      status: formData.get("status") as string,
    },
  })

  revalidatePath(`/projects/${id}`)
  redirect(`/projects/${id}`)
}

export async function deleteProject(id: string) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  await prisma.project.deleteMany({ where: { id, clerkUserId: userId } })
  revalidatePath("/")
  redirect("/")
}
