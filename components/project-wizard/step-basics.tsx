"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { WizardData } from "./types"

const PROJECT_TYPES = [
  { value: "fencing", label: "Fencing" },
  { value: "decking", label: "Decking" },
  { value: "shed", label: "Shed" },
  { value: "rabbit_hutch", label: "Rabbit Hutch" },
  { value: "chicken_coop", label: "Chicken Coop" },
  { value: "landscaping", label: "Landscaping" },
  { value: "other", label: "Other" },
]

type Props = {
  data: WizardData
  onChange: (updates: Partial<WizardData>) => void
  onNext: () => void
}

export function StepBasics({ data, onChange, onNext }: Props) {
  const canAdvance = data.name.trim().length > 0 && data.projectType.length > 0

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="name">Project Name</Label>
        <Input
          id="name"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="e.g. Backyard Privacy Fence"
          autoFocus
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="projectType">Project Type</Label>
        <Select
          value={data.projectType || undefined}
          onValueChange={(val) => onChange({ projectType: val ?? "", dimensions: {}, materialPreference: "" })}
        >
          <SelectTrigger id="projectType" className="w-full">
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

      <div className="flex justify-end pt-2">
        <Button onClick={onNext} disabled={!canAdvance}>
          Next: Details →
        </Button>
      </div>
    </div>
  )
}
