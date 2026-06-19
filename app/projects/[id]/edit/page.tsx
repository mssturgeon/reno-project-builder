import { notFound, redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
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
import { updateProject, deleteProject } from "@/app/actions/projects"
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

const STATUSES = [
  { value: "planning", label: "Planning" },
  { value: "in_progress", label: "In Progress" },
  { value: "complete", label: "Complete" },
]

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
]

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { userId } = await auth()
  if (!userId) redirect("/sign-in")

  const project = await prisma.project.findFirst({
    where: { id, clerkUserId: userId },
  })
  if (!project) notFound()

  const update = updateProject.bind(null, id)

  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">Edit Project</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Project Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={update} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="name">Project Name</Label>
                <Input id="name" name="name" defaultValue={project.name} required />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="projectType">Project Type</Label>
                <Select name="projectType" defaultValue={project.projectType} required>
                  <SelectTrigger id="projectType">
                    <SelectValue />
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
                <Label htmlFor="status">Status</Label>
                <Select name="status" defaultValue={project.status}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  name="description"
                  defaultValue={project.description ?? ""}
                  rows={3}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="locationCity">City / Township / County</Label>
                <Input
                  id="locationCity"
                  name="locationCity"
                  defaultValue={project.locationCity ?? ""}
                  placeholder="e.g. Minneapolis, Hennepin County"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="locationState">State</Label>
                  <Select name="locationState" defaultValue={project.locationState ?? ""}>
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
                  <Label htmlFor="locationZip">ZIP Code</Label>
                  <Input
                    id="locationZip"
                    name="locationZip"
                    defaultValue={project.locationZip ?? ""}
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" className="flex-1">
                  Save Changes
                </Button>
                <a href={`/projects/${id}`} className={cn(buttonVariants({ variant: "outline" }))}>
                  Cancel
                </a>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Danger zone */}
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Deleting a project removes all BOM items permanently.
            </p>
            <form action={deleteProject.bind(null, id)}>
              <Button type="submit" variant="destructive" size="sm">
                Delete Project
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
