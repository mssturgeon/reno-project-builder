"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Plus, X, Loader2 } from "lucide-react"
import { checkBom, type AiSuggestion } from "@/app/actions/ai"
import { addAiSuggestedItem } from "@/app/actions/bom"
import { toast } from "sonner"

type Props = { projectId: string }

export function AiCheckPanel({ projectId }: Props) {
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([])
  const [dismissed, setDismissed] = useState<Set<number>>(new Set())
  const [isChecking, startCheck] = useTransition()
  const [isAdding, startAdd] = useTransition()

  function handleCheck() {
    startCheck(async () => {
      try {
        const results = await checkBom(projectId)
        setSuggestions(results)
        setDismissed(new Set())
        if (results.length === 0) {
          toast.success("Your BOM looks complete — no missing items found!")
        }
      } catch {
        toast.error("AI check failed. Please try again.")
      }
    })
  }

  function handleAdd(suggestion: AiSuggestion, index: number) {
    startAdd(async () => {
      await addAiSuggestedItem(projectId, suggestion)
      toast.success(`Added "${suggestion.name}" to your BOM`)
      setDismissed((prev) => new Set([...prev, index]))
    })
  }

  function handleDismiss(index: number) {
    setDismissed((prev) => new Set([...prev, index]))
  }

  const visible = suggestions.filter((_, i) => !dismissed.has(i))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">AI Gap Analysis</h2>
        <Button
          onClick={handleCheck}
          disabled={isChecking}
          variant="outline"
          size="sm"
        >
          {isChecking ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Check my BOM
            </>
          )}
        </Button>
      </div>

      {visible.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            {visible.length} suggestion{visible.length !== 1 ? "s" : ""} — click Add to include in your BOM.
          </p>
          {suggestions.map((s, i) => {
            if (dismissed.has(i)) return null
            return (
              <Card key={i} className="border-dashed">
                <CardHeader className="pb-1 pt-3 px-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-sm font-medium">{s.name}</CardTitle>
                      <Badge variant="secondary" className="text-xs capitalize">
                        {s.category}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        className="h-7 text-xs"
                        disabled={isAdding}
                        onClick={() => handleAdd(s, i)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Add
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => handleDismiss(i)}
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pb-3 px-4">
                  <p className="text-xs text-muted-foreground">{s.reason}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
