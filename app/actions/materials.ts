"use server"

import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

export async function createMaterial(formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  const material = await prisma.material.create({
    data: {
      name: formData.get("name") as string,
      category: formData.get("category") as string,
      unit: formData.get("unit") as string,
      description: formData.get("description") as string || null,
    },
  })

  const unitPriceStr = formData.get("unitPrice") as string
  if (unitPriceStr) {
    await prisma.materialPrice.create({
      data: {
        materialId: material.id,
        clerkUserId: userId,
        unitPrice: parseFloat(unitPriceStr),
        state: formData.get("state") as string || null,
        store: formData.get("store") as string || null,
      },
    })
  }

  revalidatePath("/materials")
  redirect("/materials")
}

export async function submitPrice(materialId: string, formData: FormData) {
  const { userId } = await auth()
  if (!userId) throw new Error("Unauthorized")

  await prisma.materialPrice.create({
    data: {
      materialId,
      clerkUserId: userId,
      unitPrice: parseFloat(formData.get("unitPrice") as string),
      state: formData.get("state") as string || null,
      store: formData.get("store") as string || null,
    },
  })

  revalidatePath("/materials")
  revalidatePath(`/materials/${materialId}`)
}
