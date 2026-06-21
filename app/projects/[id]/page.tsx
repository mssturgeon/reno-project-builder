import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { Nav } from "@/components/nav"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { BomTable } from "@/components/bom-table"
import { AddBomItemForm } from "@/components/add-bom-item-form"
import { AiCheckPanel } from "@/components/ai-check-panel"
import { Pencil } from "lucide-react"
import type { BomItem } from "@/app/generated/prisma/client"

const STATUS_LABELS: Record<string, string> = {
  planning: "Planning",
  in_progress: "In Progress",
  complete: "Complete",
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const project = await prisma.project.findFirst({
    where: { id, clerkUserId: userId },
    include: { bomItems: { orderBy: { sortOrder: "asc" } } },
  })
  if (!project) notFound()

  const bomItems = project.bomItems.map((item: BomItem) => ({
    id: item.id,
    name: item.name,
    quantity: Number(item.quantity),
    unit: item.unit,
    unitPriceSnapshot: item.unitPriceSnapshot ? Number(item.unitPriceSnapshot) : null,
    isStub: item.isStub,
    isOwned: item.isOwned,
    addedByAi: item.addedByAi,
    notes: item.notes,
  }))

  // Owned items stay on the plan but are excluded from cost and the unpriced count.
  const pricedItems = bomItems.filter((i) => !i.isOwned && i.unitPriceSnapshot != null)
  const total = pricedItems.reduce(
    (sum: number, i: typeof bomItems[0]) => sum + i.unitPriceSnapshot! * i.quantity,
    0
  )
  const stubCount = bomItems.filter((i) => !i.isOwned && i.isStub).length
  const ownedCount = bomItems.filter((i) => i.isOwned).length

  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-semibold">{project.name}</h1>
              <Badge variant="secondary">{STATUS_LABELS[project.status] ?? project.status}</Badge>
            </div>
            <p className="text-sm text-muted-foreground capitalize">
              {project.projectType.replace(/_/g, " ")}
              {project.locationState ? ` · ${project.locationState}` : ""}
              {project.locationZip ? ` ${project.locationZip}` : ""}
            </p>
            {project.description && (
              <p className="text-sm mt-2 text-muted-foreground max-w-prose">{project.description}</p>
            )}
          </div>
          <Button variant="outline" size="sm" render={<Link href={`/projects/${id}/edit`} />}>
            <Pencil className="w-3.5 h-3.5 mr-1.5" />
            Edit
          </Button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Estimated Total
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{total > 0 ? `$${total.toFixed(2)}` : "—"}</p>
              {stubCount > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {stubCount} item{stubCount !== 1 ? "s" : ""} unpriced
                </p>
              )}
              {ownedCount > 0 && (
                <p className="text-xs text-emerald-700 mt-1">
                  {ownedCount} on hand (excluded)
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Line Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{bomItems.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold capitalize">
                {project.status.replace(/_/g, " ")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* BOM */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Bill of Materials</h2>
          <BomTable projectId={id} items={bomItems} />

          <Separator />

          <div>
            <h3 className="text-sm font-medium mb-3">Add Item</h3>
            <AddBomItemForm
              projectId={id}
              materials={[]}
              locationState={project.locationState}
            />
          </div>
        </div>

        <Separator />

        {/* AI Check */}
        <AiCheckPanel projectId={id} />
      </main>
    </div>
  )
}
