import { Nav } from "@/components/nav"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createMaterial } from "@/app/actions/materials"
import { cn } from "@/lib/utils"

const CATEGORIES = [
  "lumber",
  "fasteners",
  "concrete",
  "hardware",
  "finish",
  "tools",
  "safety",
  "landscaping",
  "other",
]

const UNITS = [
  { value: "each", label: "Each" },
  { value: "bag", label: "Bag" },
  { value: "lb", label: "Pound (lb)" },
  { value: "linear_ft", label: "Linear Foot" },
  { value: "sq_ft", label: "Square Foot" },
  { value: "board", label: "Board" },
  { value: "gallon", label: "Gallon" },
  { value: "tube", label: "Tube" },
  { value: "roll", label: "Roll" },
  { value: "pallet", label: "Pallet" },
]

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
]

export default function NewMaterialPage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">Add Material</h1>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Material Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createMaterial} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="name">Material Name</Label>
                <Input id="name" name="name" placeholder="e.g. Cedar 2x6x8" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="category">Category</Label>
                  <Select name="category" required>
                    <SelectTrigger id="category">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c} className="capitalize">
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="unit">Unit</Label>
                  <Select name="unit" required>
                    <SelectTrigger id="unit">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent>
                      {UNITS.map((u) => (
                        <SelectItem key={u.value} value={u.value}>
                          {u.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Brief description, common use, specs…"
                  rows={2}
                />
              </div>

              <div className="border rounded-lg p-4 space-y-4 bg-muted/40">
                <p className="text-sm font-medium">Submit an Initial Price (optional)</p>
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="unitPrice" className="text-xs">
                      Unit Price ($)
                    </Label>
                    <Input
                      id="unitPrice"
                      name="unitPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="e.g. 4.99"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="store" className="text-xs">
                      Store
                    </Label>
                    <Input
                      id="store"
                      name="store"
                      placeholder="Menards…"
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="state" className="text-xs">
                      State
                    </Label>
                    <Select name="state">
                      <SelectTrigger id="state" className="h-8 text-sm">
                        <SelectValue placeholder="Select…" />
                      </SelectTrigger>
                      <SelectContent>
                        {US_STATES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1">
                  Add to Catalog
                </Button>
                <a href="/materials" className={cn(buttonVariants({ variant: "outline" }))}>
                  Cancel
                </a>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
