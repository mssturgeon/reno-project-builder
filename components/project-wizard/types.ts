export type Clarification = {
  question: string
  answer: string
}

export type WizardData = {
  name: string
  projectType: string
  description: string
  dimensions: Record<string, string>
  materialPreference: string
  qualityTier: string
  isIndoor: boolean
  locality: string
  locationState: string
  locationZip: string
  clarifications: Clarification[]
}

export const QUALITY_TIERS = [
  { value: "standard", label: "Standard", hint: "Budget-friendly, builder-grade materials" },
  { value: "mid", label: "Mid-grade", hint: "Better durability and finish" },
  { value: "premium", label: "Premium", hint: "Top-tier materials and hardware" },
]

export type GeneratedBomItem = {
  name: string
  category: string
  unit: string
  quantity: number
  reason: string
}

export const EMPTY_WIZARD_DATA: WizardData = {
  name: "",
  projectType: "",
  description: "",
  dimensions: {},
  materialPreference: "",
  qualityTier: "standard",
  isIndoor: false,
  locality: "",
  locationState: "",
  locationZip: "",
  clarifications: [],
}

export const PROJECT_TYPE_LABELS: Record<string, string> = {
  fencing: "Fencing",
  decking: "Decking",
  shed: "Shed",
  rabbit_hutch: "Rabbit Hutch",
  chicken_coop: "Chicken Coop",
  landscaping: "Landscaping",
  other: "Other",
}
