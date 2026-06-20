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
        .filter((_, i) => checked.has(i))
        .map(({ name, category, unit, quantity }) => ({ name, category, unit, quantity }))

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
          {checked.size} of {items.length} items selected
        </p>
        <button
          type="button"
          onClick={toggleAll}
          className="text-sm text-primary underline-offset-2 hover:underline"
        >
          {checked.size === items.length ? "Deselect all" : "Select all"}
        </button>
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
        {items.map((item, idx) => (
          <label
            key={idx}
            className={`flex cursor-pointer gap-3 rounded-lg border p-3 transition-colors ${
              checked.has(idx)
                ? "border-primary/30 bg-primary/5"
                : "border-border bg-transparent opacity-50"
            }`}
          >
            <input
              type="checkbox"
              checked={checked.has(idx)}
              onChange={() => toggleItem(idx)}
              className="mt-0.5 shrink-0 accent-primary"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium">{item.name}</span>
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
              </div>
              <p className="text-xs text-muted-foreground">{item.reason}</p>
            </div>
          </label>
        ))}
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
