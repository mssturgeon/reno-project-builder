"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import type { AiQuestion } from "@/app/actions/ai"
import type { Clarification, WizardData } from "./types"

type Props = {
  questions: AiQuestion[]
  clarifications: Clarification[]
  onChangeClarification: (idx: number, answer: string) => void
  onBack: () => void
  onGenerate: () => void
  generating: boolean
  error: string | null
  onChange: (updates: Partial<WizardData>) => void
}

export function StepClarify({
  questions,
  clarifications,
  onChangeClarification,
  onBack,
  onGenerate,
  generating,
  error,
}: Props) {
  if (questions.length === 0) {
    return (
      <div className="space-y-5">
        <p className="text-sm text-muted-foreground">
          No clarifying questions needed — Claude has enough context. Click Generate to build your BOM.
        </p>
        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
        )}
        <div className="flex justify-between pt-2">
          <Button variant="outline" onClick={onBack} disabled={generating}>← Back</Button>
          <Button onClick={onGenerate} disabled={generating}>
            {generating ? (
              <span className="flex items-center gap-2">
                <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Generating BOM…
              </span>
            ) : "Generate BOM →"}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Answer what you can — skip anything that doesn&apos;t apply. These help Claude build a more accurate BOM.
      </p>

      <div className="space-y-5">
        {questions.map((q, idx) => (
          <div key={idx} className="space-y-1.5">
            <Label className="text-sm font-medium">{q.question}</Label>
            {q.hint && (
              <p className="text-xs text-muted-foreground">{q.hint}</p>
            )}
            <Textarea
              value={clarifications[idx]?.answer ?? ""}
              onChange={(e) => onChangeClarification(idx, e.target.value)}
              placeholder="Your answer (optional)…"
              rows={2}
            />
          </div>
        ))}
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={onBack} disabled={generating}>
          ← Back
        </Button>
        <Button onClick={onGenerate} disabled={generating}>
          {generating ? (
            <span className="flex items-center gap-2">
              <span className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              Generating BOM…
            </span>
          ) : (
            "Generate BOM →"
          )}
        </Button>
      </div>
    </div>
  )
}
