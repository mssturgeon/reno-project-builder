"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { createProjectWithBom } from "@/app/actions/projects"
import type { WizardData, GeneratedBomItem } from "./types"

type Props = {
  data: WizardData
  items: GeneratedBomItem[]
  sessionId: string
  onBack: () => void
}

const CATEGORY_COLORS: Record<string, string> = {
  lumber: "bg-amber-100 text-amber-800",
  fasteners: "bg-zinc-100 text-zinc-800",
  concrete: "bg-stone-100 text-stone-800",
  hardware: "bg-blue-100 text-blue-800",
  finish: "bg-purple-100 text-purple-800",
  tools: "bg-red-100 text-red-800",
  safety: "bg-orange-100 text-orange-800",
  landscaping: "bg-green-100 text-green-800",
  other: "bg-muted text-muted-foreground",
}

export function StepReview({ data, items, sessionId, onBack }: Props) {
  const router = useRouter()
  const [checked, setChecked] = useState<Set<number>>(() => new Set(items.map((_, i) => i)))
  const [owned, setOwned] = useState<Set<number>>(() => new Set())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleItem(idx: number) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  function toggleOwned(idx: number) {
    setOwned((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  function toggleAll() {
    if (checked.size === items.length) {
      setChecked(new Set())
    } else {
      setChecked(new Set(items.map((_, i) => i)))
    }
  }

  async function handleSave() {
    setSaving(true)
    setError(null)
    try {
      const selectedItems = items
        .map((item, i) => ({ item, i }))
        .filter(({ i }) => checked.has(i))
        .map(({ item, i }) => ({
          name: item.name,
          category: item.category,
          unit: item.unit,
          quantity: item.quantity,
          isOwned: owned.has(i),
        }))

      const result = await createProjectWithBom(
        {
          name: data.name,
          projectType: data.projectType,
          description: data.description,
          locationCity: data.locality,
          locationState: data.locationState,
          locationZip: data.locationZip,
          dimensionsJson: JSON.stringify(data.dimensions),
        },
        selectedItems,
        sessionId
      )

      router.push(`/projects/${result.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save project")
      setSaving(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="space-y-5">
        <p className="text-muted-foreground text-sm">
          No items were generated. You can still save the project and add items manually.
        </p>
        <div className="flex justify-between pt-2">
          <Button variant="outline" onClick={onBack}>← Back</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "Save Project (empty BOM)"}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {checked.size} of {items.length} selected
          {owned.size > 0 ? ` · ${owned.size} on hand` : ""}
        </p>
        <button
          type="button"
          onClick={toggleAll}
          className="text-sm text-primary underline-offset-2 hover:underline"
        >
          {checked.size === items.length ? "Deselect all" : "Select all"}
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        Uncheck items you don&apos;t need. Mark <span className="font-medium">Have it</span> for
        anything you already own (tools, leftover stock, supplies) — it stays on the plan but
        won&apos;t be counted in your cost.
      </p>

      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        {items.map((item, idx) => {
          const isChecked = checked.has(idx)
          const isOwned = owned.has(idx)
          return (
            <div
              key={idx}
              className={`flex gap-3 rounded-lg border p-3 transition-colors ${
                !isChecked
                  ? "border-border bg-transparent opacity-50"
                  : isOwned
                  ? "border-emerald-300 bg-emerald-50/50"
                  : "border-primary/30 bg-primary/5"
              }`}
            >
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => toggleItem(idx)}
                className="mt-0.5 shrink-0 cursor-pointer accent-primary"
                aria-label={`Include ${item.name}`}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-sm font-medium ${isOwned ? "line-through decoration-emerald-500/50" : ""}`}>
                    {item.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    × {item.quantity} {item.unit}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.other
                    }`}
                  >
                    {item.category}
                  </span>
                  {isOwned && (
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                      On hand
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{item.reason}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleOwned(idx)}
                disabled={!isChecked}
                className={`h-fit shrink-0 self-center rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-40 ${
                  isOwned
                    ? "border-emerald-300 bg-emerald-100 text-emerald-800"
                    : "border-input bg-transparent text-muted-foreground hover:bg-muted"
                }`}
              >
                {isOwned ? "✓ Have it" : "Have it"}
              </button>
            </div>
          )
        })}
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
      )}

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={onBack} disabled={saving}>
          ← Back
        </Button>
        <Button onClick={handleSave} disabled={saving || checked.size === 0}>
          {saving ? "Saving…" : `Save Project with ${checked.size} item${checked.size !== 1 ? "s" : ""}`}
        </Button>
      </div>
    </div>
  )
}
