"use client"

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
import type { WizardData } from "./types"
import { QUALITY_TIERS } from "./types"

type DimensionField =
  | { key: string; label: string; type: "number"; placeholder?: string; hint?: string }
  | { key: string; label: string; type: "select"; options: string[] }

function getDimensionFields(projectType: string): DimensionField[] {
  switch (projectType) {
    case "fencing":
      return [
        { key: "linearFeet", label: "Total Fence Length (linear feet)", type: "number", placeholder: "e.g. 200" },
        { key: "height", label: "Fence Height", type: "select", options: ["3 ft", "4 ft", "5 ft", "6 ft", "8 ft"] },
        { key: "gates", label: "Number of Gates", type: "number", placeholder: "e.g. 2" },
      ]
    case "decking":
      return [
        { key: "lengthFt", label: "Deck Length (feet)", type: "number", placeholder: "e.g. 20" },
        { key: "widthFt", label: "Deck Width (feet)", type: "number", placeholder: "e.g. 12" },
        { key: "heightOffGround", label: "Height Off Ground", type: "select", options: ["Ground level", "Low (<2 ft)", "Elevated (2–4 ft)", "High (>4 ft)"] },
        { key: "includeRailing", label: "Include Railing?", type: "select", options: ["Yes", "No"] },
      ]
    case "shed":
      return [
        { key: "lengthFt", label: "Shed Length (feet)", type: "number", placeholder: "e.g. 12" },
        { key: "widthFt", label: "Shed Width (feet)", type: "number", placeholder: "e.g. 10" },
        { key: "wallHeightFt", label: "Wall Height", type: "select", options: ["7 ft", "8 ft", "9 ft", "10 ft", "12 ft"] },
        { key: "roofStyle", label: "Roof Style", type: "select", options: ["Gable", "Lean-to", "Gambrel"] },
      ]
    case "rabbit_hutch":
      return [
        { key: "lengthFt", label: "Length (feet)", type: "number", placeholder: "e.g. 6" },
        { key: "widthFt", label: "Width (feet)", type: "number", placeholder: "e.g. 3" },
        { key: "heightFt", label: "Height (feet)", type: "number", placeholder: "e.g. 3" },
        { key: "levels", label: "Levels", type: "select", options: ["1", "2"] },
      ]
    case "chicken_coop":
      return [
        { key: "numBirds", label: "Number of Birds", type: "number", placeholder: "e.g. 6" },
        { key: "style", label: "Coop Style", type: "select", options: ["Stationary", "Mobile (tractor)"] },
        { key: "includeRun", label: "Include Chicken Run?", type: "select", options: ["Yes", "No"] },
      ]
    case "landscaping":
      return [
        { key: "lengthFt", label: "Area Length (feet)", type: "number", placeholder: "e.g. 30" },
        { key: "widthFt", label: "Area Width (feet)", type: "number", placeholder: "e.g. 20" },
        {
          key: "scopeType", label: "Scope Type", type: "select",
          options: ["Lawn leveling", "Garden bed", "Mulching", "Grading", "Retaining wall", "Other"],
        },
      ]
    default:
      return []
  }
}

function getMaterialOptions(projectType: string): string[] {
  switch (projectType) {
    case "fencing":
      return ["Cedar", "Pressure-treated pine", "Vinyl", "Chain-link", "Split rail cedar"]
    case "decking":
      return ["Cedar", "Pressure-treated pine", "Composite (Trex-style)", "Hardwood (Ipe)"]
    case "shed":
      return ["Wood framing + T1-11 siding", "Wood framing + LP siding", "Metal kit", "Vinyl kit"]
    case "rabbit_hutch":
    case "chicken_coop":
      return ["Untreated pine + hardware cloth", "Cedar + hardware cloth", "Plywood + hardware cloth"]
    default:
      return []
  }
}

type Props = {
  data: WizardData
  onChange: (updates: Partial<WizardData>) => void
  onBack: () => void
  onNext: () => void
}

export function StepDetails({ data, onChange, onBack, onNext }: Props) {
  const fields = getDimensionFields(data.projectType)
  const materialOptions = getMaterialOptions(data.projectType)

  function setDimension(key: string, value: string | null) {
    onChange({ dimensions: { ...data.dimensions, [key]: value ?? "" } })
  }

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={data.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Describe what you're building…"
          rows={4}
        />
        <div className="rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">The more detail, the better the BOM.</span>{" "}
          Helpful things to mention:
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>Style or construction method (e.g. ship-ladder vs standard stairs)</li>
            <li>Specific dimensions or spans beyond the fields below</li>
            <li>Material or finish preferences</li>
            <li>Existing structures it attaches to, site conditions, or code/HOA constraints</li>
          </ul>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Build Environment</Label>
        <div className="flex gap-2">
          {[
            { value: false, label: "Outdoor" },
            { value: true, label: "Indoor" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              onClick={() => onChange({ isIndoor: value })}
              className={`flex-1 rounded-lg border py-2 text-sm font-medium transition-colors ${
                data.isIndoor === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-transparent text-foreground hover:bg-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {fields.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm font-medium text-muted-foreground">Dimensions</p>
          <div className="grid grid-cols-2 gap-4">
            {fields.map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label>{field.label}</Label>
                {field.type === "number" ? (
                  <Input
                    type="number"
                    min={0}
                    value={data.dimensions[field.key] ?? ""}
                    onChange={(e) => setDimension(field.key, e.target.value)}
                    placeholder={field.placeholder}
                  />
                ) : (
                  <Select
                    value={data.dimensions[field.key] || undefined}
                    onValueChange={(val) => setDimension(field.key, val ?? "")}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select…" />
                    </SelectTrigger>
                    <SelectContent>
                      {field.options.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {materialOptions.length > 0 && (
        <div className="space-y-1.5">
          <Label>Material Preference</Label>
          <Select
            value={data.materialPreference || undefined}
            onValueChange={(val) => onChange({ materialPreference: val ?? "" })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select material…" />
            </SelectTrigger>
            <SelectContent>
              {materialOptions.map((opt) => (
                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-1.5">
        <Label>Quality Tier</Label>
        <div className="grid grid-cols-3 gap-2">
          {QUALITY_TIERS.map((tier) => (
            <button
              key={tier.value}
              type="button"
              onClick={() => onChange({ qualityTier: tier.value })}
              className={`rounded-lg border px-2 py-2.5 text-left transition-colors ${
                data.qualityTier === tier.value
                  ? "border-primary bg-primary/5"
                  : "border-input bg-transparent hover:bg-muted"
              }`}
            >
              <span className="block text-sm font-medium">{tier.label}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{tier.hint}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex justify-between pt-2">
        <Button variant="outline" onClick={onBack}>
          ← Back
        </Button>
        <Button onClick={onNext}>
          Next: Location →
        </Button>
      </div>
    </div>
  )
}
