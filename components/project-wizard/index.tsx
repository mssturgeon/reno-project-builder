"use client"

import { useState } from "react"
import { generateBom } from "@/app/actions/ai"
import { StepBasics } from "./step-basics"
import { StepDetails } from "./step-details"
import { StepLocation } from "./step-location"
import { StepReview } from "./step-review"
import { EMPTY_WIZARD_DATA, PROJECT_TYPE_LABELS } from "./types"
import type { WizardData, GeneratedBomItem } from "./types"

const STEPS = [
  { num: 1, label: "Basics" },
  { num: 2, label: "Details" },
  { num: 3, label: "Location" },
  { num: 4, label: "Review BOM" },
]

export function ProjectWizard() {
  const [step, setStep] = useState(1)
  const [data, setData] = useState<WizardData>(EMPTY_WIZARD_DATA)
  const [generatedItems, setGeneratedItems] = useState<GeneratedBomItem[]>([])
  const [generating, setGenerating] = useState(false)
  const [genError, setGenError] = useState<string | null>(null)

  function updateData(updates: Partial<WizardData>) {
    setData((prev) => ({ ...prev, ...updates }))
  }

  async function handleGenerate() {
    setGenerating(true)
    setGenError(null)
    try {
      const items = await generateBom({
        projectType: data.projectType,
        name: data.name,
        description: data.description,
        dimensions: data.dimensions,
        materialPreference: data.materialPreference,
        locality: data.locality,
        locationState: data.locationState,
        locationZip: data.locationZip,
        budgetEstimate: data.budgetEstimate,
      })
      setGeneratedItems(items)
      setStep(4)
    } catch (e) {
      setGenError(e instanceof Error ? e.message : "Generation failed")
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Step progress */}
      <nav className="flex items-center gap-0">
        {STEPS.map((s, i) => (
          <div key={s.num} className="flex flex-1 items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`flex size-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  step === s.num
                    ? "bg-primary text-primary-foreground"
                    : step > s.num
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {step > s.num ? "✓" : s.num}
              </div>
              <span className={`hidden text-xs sm:block ${step === s.num ? "font-medium" : "text-muted-foreground"}`}>
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`mx-1 h-px flex-1 transition-colors ${step > s.num ? "bg-primary/40" : "bg-border"}`} />
            )}
          </div>
        ))}
      </nav>

      {/* Step header */}
      <div>
        <h2 className="text-lg font-semibold">
          {step === 1 && "What are you building?"}
          {step === 2 && `${PROJECT_TYPE_LABELS[data.projectType] ?? "Project"} — Dimensions & Materials`}
          {step === 3 && "Where is this project?"}
          {step === 4 && "Review Your AI-Generated BOM"}
        </h2>
        {step === 4 && (
          <p className="mt-1 text-sm text-muted-foreground">
            Uncheck any items you don&apos;t need. Prices can be added from your project page.
          </p>
        )}
      </div>

      {/* Step content */}
      {step === 1 && (
        <StepBasics
          data={data}
          onChange={updateData}
          onNext={() => setStep(2)}
        />
      )}
      {step === 2 && (
        <StepDetails
          data={data}
          onChange={updateData}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}
      {step === 3 && (
        <StepLocation
          data={data}
          onChange={updateData}
          onBack={() => setStep(2)}
          onGenerate={handleGenerate}
          generating={generating}
          error={genError}
        />
      )}
      {step === 4 && (
        <StepReview
          data={data}
          items={generatedItems}
          onBack={() => setStep(3)}
        />
      )}
    </div>
  )
}
