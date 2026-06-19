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

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
]

type Props = {
  data: WizardData
  onChange: (updates: Partial<WizardData>) => void
  onBack: () => void
  onGenerate: () => void
  generating: boolean
  error: string | null
}

export function StepLocation({ data, onChange, onBack, onGenerate, generating, error }: Props) {
  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="locality">City / Township / County</Label>
        <Input
          id="locality"
          value={data.locality}
          onChange={(e) => onChange({ locality: e.target.value })}
          placeholder="e.g. Minneapolis, Hennepin County"
        />
        <p className="text-xs text-muted-foreground">
          Used by AI to account for local building codes and climate.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="locationState">State</Label>
          <Select
            value={data.locationState || undefined}
            onValueChange={(val) => onChange({ locationState: val ?? "" })}
          >
            <SelectTrigger id="locationState" className="w-full">
              <SelectValue placeholder="Select state…" />
            </SelectTrigger>
            <SelectContent>
              {US_STATES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="locationZip">ZIP Code (optional)</Label>
          <Input
            id="locationZip"
            value={data.locationZip}
            onChange={(e) => onChange({ locationZip: e.target.value })}
            placeholder="e.g. 55401"
            maxLength={10}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="budgetEstimate">Budget Estimate (optional)</Label>
        <div className="relative">
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
          <Input
            id="budgetEstimate"
            type="number"
            min={0}
            value={data.budgetEstimate}
            onChange={(e) => onChange({ budgetEstimate: e.target.value })}
            placeholder="0"
            className="pl-6"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Helps Claude tailor material suggestions to your budget.
        </p>
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error} — please try again.
        </p>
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
