import { Nav } from "@/components/nav"
import { Button } from "@/components/ui/button"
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
import { createProject } from "@/app/actions/projects"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const PROJECT_TYPES = [
  { value: "fencing", label: "Fencing" },
  { value: "decking", label: "Decking" },
  { value: "shed", label: "Shed" },
  { value: "rabbit_hutch", label: "Rabbit Hutch" },
  { value: "chicken_coop", label: "Chicken Coop" },
  { value: "landscaping", label: "Landscaping" },
  { value: "other", label: "Other" },
]

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
]

export default function NewProjectPage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">New Project</h1>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createProject} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="name">Project Name</Label>
                <Input id="name" name="name" placeholder="e.g. Backyard Privacy Fence" required />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="projectType">Project Type</Label>
                <Select name="projectType" required>
                  <SelectTrigger id="projectType">
                    <SelectValue placeholder="Select type…" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="Describe the project — size, materials in mind, special requirements…"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="locationState">State</Label>
                  <Select name="locationState">
                    <SelectTrigger id="locationState">
                      <SelectValue placeholder="Select state…" />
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

                <div className="space-y-1.5">
                  <Label htmlFor="locationZip">ZIP Code (optional)</Label>
                  <Input
                    id="locationZip"
                    name="locationZip"
                    placeholder="e.g. 55401"
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1">
                  Create Project
                </Button>
                <a href="/" className={cn(buttonVariants({ variant: "outline" }))}>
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
