import { notFound } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { Nav } from "@/components/nav"

// Dev-only AI observability panel. Capture is always-on (all environments),
// but this read view is gated to non-production.
export const dynamic = "force-dynamic"

const ACTION_COLORS: Record<string, string> = {
  getClarifications: "bg-blue-100 text-blue-800",
  generateBom: "bg-green-100 text-green-800",
  checkBom: "bg-purple-100 text-purple-800",
}

function fmtTokens(input: number | null, output: number | null): string {
  if (input == null && output == null) return "—"
  return `${input ?? "?"} in / ${output ?? "?"} out`
}

export default async function AiLogPage() {
  if (process.env.NODE_ENV === "production") notFound()

  const { userId } = await auth()
  if (!userId) notFound()

  const rows = await prisma.aiInteraction.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  })

  return (
    <div className="min-h-screen bg-muted/30">
      <Nav />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-baseline justify-between">
          <h1 className="text-2xl font-semibold">AI Interaction Log</h1>
          <span className="text-sm text-muted-foreground">
            {rows.length} most recent {rows.length === 1 ? "call" : "calls"} · dev only
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="rounded-lg border bg-white p-6 text-sm text-muted-foreground">
            No AI interactions logged yet. Run the project wizard to generate some.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => {
              const isError = row.rawResponse?.startsWith("__ERROR__:") ?? false
              return (
                <div key={row.id} className="rounded-lg border bg-white p-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                        ACTION_COLORS[row.action] ?? "bg-muted text-muted-foreground"
                      }`}
                    >
                      {row.action}
                    </span>
                    {row.parsedOk ? (
                      <span className="text-xs font-medium text-green-700">✓ parsed</span>
                    ) : (
                      <span className="text-xs font-medium text-destructive">✗ parse failed</span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {fmtTokens(row.inputTokens, row.outputTokens)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {row.latencyMs != null ? `${row.latencyMs} ms` : "—"}
                    </span>
                    <span className="text-xs text-muted-foreground">{row.model}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {row.createdAt.toLocaleString()}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>
                      session <code className="font-mono">{row.sessionId.slice(0, 8)}</code>
                    </span>
                    <span>
                      project{" "}
                      {row.projectId ? (
                        <code className="font-mono">{row.projectId.slice(0, 8)}</code>
                      ) : (
                        <span className="italic">unlinked</span>
                      )}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    <details className="rounded-md border bg-muted/40">
                      <summary className="cursor-pointer px-3 py-2 text-xs font-medium select-none">
                        Prompt ({row.prompt.length} chars)
                      </summary>
                      <pre className="overflow-x-auto whitespace-pre-wrap px-3 pb-3 text-xs">
                        {row.prompt}
                      </pre>
                    </details>
                    <details className="rounded-md border bg-muted/40">
                      <summary className="cursor-pointer px-3 py-2 text-xs font-medium select-none">
                        Raw response {isError && <span className="text-destructive">(error)</span>}
                        {row.rawResponse ? ` (${row.rawResponse.length} chars)` : " (empty)"}
                      </summary>
                      <pre
                        className={`overflow-x-auto whitespace-pre-wrap px-3 pb-3 text-xs ${
                          isError ? "text-destructive" : ""
                        }`}
                      >
                        {row.rawResponse ?? "(no response captured)"}
                      </pre>
                    </details>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
