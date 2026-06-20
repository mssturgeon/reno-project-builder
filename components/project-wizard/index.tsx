"use client"

import { useState } from "react"
import { getClarifications, generateBom } from "@/app/actions/ai"
import type { AiQuestion } from "@/app/actions/ai"
import { StepBasics } from "./step-basics"
import { StepDetails } from "./step-details"
import { StepLocation } from "./step-location"
import { StepClarify } from "./step-clarify"
import { StepReview } from "./step-review"
import { EMPTY_WIZARD_DATA, PROJECT_TYPE_LABELS } from "./types"
import type { WizardData, GeneratedBomItem } from "./types"

const STEPS = [
  { num: 1, label: "Basics" },
  { num: 2, label: "Details" },
  { num: 3, label: "Location" },
  { num: 4, label: "Clarify" },
  { num: 5, label: "Review BOM" },
]

export function ProjectWizard() {
  // One session id per wizard run — stitches clarify + generate + save
  // together as a single training record (linked to projectId at save).
  const [sessionId] = useState(() => crypto.randomUUID())
  const [step, setStep] = useState(1)
  const [data, setData] = useState<WizardData>(EMPTY_WIZARD_DATA)
  const [questions, setQuestions] = useState<AiQuestion[]>([])
  const [generatedItems, setGeneratedItems] = useState<GeneratedBomItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function updateData(updates: Partial<WizardData>) {
    setData((prev) => ({ ...prev, ...updates }))
  }

  function setClarificationAnswer(idx: number, answer: string) {
    setData((prev) => {
      const next = [...prev.clarifications]
      next[idx] = { question: questions[idx]?.question ?? "", answer }
      return { ...prev, clarifications: next }
    })
  }

  async function handleLocationNext() {
    setLoading(true)
    setError(null)
    try {
      const qs = await getClarifications({
        sessionId,
        projectType: data.projectType,
        name: data.name,
        description: data.description,
        dimensions: data.dimensions,
        materialPreference: data.materialPreference,
        isIndoor: data.isIndoor,
      })
      setQuestions(qs)
      setData((prev) => ({
        ...prev,
        clarifications: qs.map((q) => ({ question: q.question, answer: "" })),
      }))
      setStep(4)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate clarifying questions")
    } finally {
      setLoading(false)
    }
  }

  async function handleGenerate() {
    setLoading(true)
    setError(null)
    try {
      const items = await generateBom({
        sessionId,
        projectType: data.projectType,
        name: data.name,
        description: data.description,
        dimensions: data.dimensions,
        materialPreference: data.materialPreference,
        isIndoor: data.isIndoor,
        locality: data.locality,
        locationState: data.locationState,
        locationZip: data.locationZip,
        budgetEstimate: data.budgetEstimate,
        clarifications: data.clarifications,
      })
      setGeneratedItems(items)
      setStep(5)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed")
    } finally {
      setLoading(false)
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
          {step === 4 && "A few quick questions"}
          {step === 5 && "Review Your AI-Generated BOM"}
        </h2>
        {step === 5 && (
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
          onNext={handleLocationNext}
          loading={loading}
          error={error}
        />
      )}
      {step === 4 && (
        <StepClarify
          questions={questions}
          clarifications={data.clarifications}
          onChangeClarification={setClarificationAnswer}
          onChange={updateData}
          onBack={() => setStep(3)}
          onGenerate={handleGenerate}
          generating={loading}
          error={error}
        />
      )}
      {step === 5 && (
        <StepReview
          data={data}
          items={generatedItems}
          sessionId={sessionId}
          onBack={() => setStep(4)}
        />
      )}
    </div>
  )
}
