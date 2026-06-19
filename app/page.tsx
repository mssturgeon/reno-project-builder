import Link from "next/link"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Nav } from "@/components/nav"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus } from "lucide-react"
import type { BomItem } from "@/app/generated/prisma/client"

const STATUS_LABELS: Record<string, string> = {
  planning: "Planning",
  in_progress: "In Progress",
  complete: "Complete",
}

const STATUS_VARIANTS: Record<string, "default" | "secondary" | "outline"> = {
  planning: "secondary",
  in_progress: "default",
  complete: "outline",
}

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const projects = await prisma.project.findMany({
    where: { clerkUserId: userId },
    include: { bomItems: true },
    orderBy: { updatedAt: "desc" },
  })

  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">My Projects</h1>
          <Button render={<Link href="/projects/new" />}>
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground mb-4">No projects yet.</p>
              <Button render={<Link href="/projects/new" />}>
                Create your first project
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const total = project.bomItems.reduce(
                (sum: number, item: BomItem) =>
                  item.unitPriceSnapshot
                    ? sum + Number(item.unitPriceSnapshot) * Number(item.quantity)
                    : sum,
                0
              )
              const stubCount = project.bomItems.filter((i: BomItem) => i.isStub).length

              return (
                <Link key={project.id} href={`/projects/${project.id}`}>
                  <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base leading-snug">{project.name}</CardTitle>
                        <Badge variant={STATUS_VARIANTS[project.status] ?? "secondary"}>
                          {STATUS_LABELS[project.status] ?? project.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground capitalize">
                        {project.projectType.replace(/_/g, " ")}
                        {project.locationState ? ` · ${project.locationState}` : ""}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-end justify-between">
                        <div>
                          <p className="text-2xl font-semibold">
                            {total > 0 ? `$${total.toFixed(2)}` : "—"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {project.bomItems.length} item{project.bomItems.length !== 1 ? "s" : ""}
                            {stubCount > 0 ? ` · ${stubCount} unpriced` : ""}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
