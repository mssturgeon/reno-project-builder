import Link from "next/link"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { Nav } from "@/components/nav"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Plus } from "lucide-react"
import { SubmitPriceDialog } from "@/components/submit-price-dialog"
import type { Material, MaterialPrice } from "@/app/generated/prisma/client"

type MaterialWithPrices = Material & { prices: MaterialPrice[] }

function avgPrice(prices: MaterialPrice[]): number | null {
  if (prices.length === 0) return null
  const sum = prices.reduce((s: number, p: MaterialPrice) => s + Number(p.unitPrice), 0)
  return sum / prices.length
}

export default async function MaterialsPage() {
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const materials = await prisma.material.findMany({
    include: { prices: { orderBy: { createdAt: "desc" } } },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  })

  const byCategory = (materials as MaterialWithPrices[]).reduce<Record<string, MaterialWithPrices[]>>(
    (acc: Record<string, MaterialWithPrices[]>, m: MaterialWithPrices) => {
      acc[m.category] = acc[m.category] ?? []
      acc[m.category].push(m)
      return acc
    },
    {}
  )

  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Materials Catalog</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Community-sourced materials and regional pricing
            </p>
          </div>
          <Button render={<Link href="/materials/new" />}>
            <Plus className="w-4 h-4 mr-2" />
            Add Material
          </Button>
        </div>

        {materials.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground mb-4">No materials in the catalog yet.</p>
              <Button render={<Link href="/materials/new" />}>
                Add the first material
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-8">
            {Object.entries(byCategory).map(([category, items]) => (
              <div key={category}>
                <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2 capitalize">
                  {category}
                </h2>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead className="w-24">Unit</TableHead>
                        <TableHead className="w-32 text-right">Avg Price</TableHead>
                        <TableHead className="w-20 text-right">Submissions</TableHead>
                        <TableHead className="w-24" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {items.map((m: MaterialWithPrices) => {
                        const avg = avgPrice(m.prices)
                        return (
                          <TableRow key={m.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{m.name}</p>
                                {m.description && (
                                  <p className="text-xs text-muted-foreground">{m.description}</p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {m.unit}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {avg != null ? `$${avg.toFixed(2)}` : <span className="text-muted-foreground">—</span>}
                            </TableCell>
                            <TableCell className="text-right text-muted-foreground">
                              {m.prices.length}
                            </TableCell>
                            <TableCell>
                              <SubmitPriceDialog materialId={m.id} materialName={m.name} />
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
