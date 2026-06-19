import { Nav } from "@/components/nav"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProjectWizard } from "@/components/project-wizard"

export default function NewProjectPage() {
  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold">New Project</h1>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project Setup</CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectWizard />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
