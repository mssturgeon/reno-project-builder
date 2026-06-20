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
  isIndoor: boolean
  locality: string
  locationState: string
  locationZip: string
  budgetEstimate: string
  clarifications: Clarification[]
}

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
  isIndoor: false,
  locality: "",
  locationState: "",
  locationZip: "",
  budgetEstimate: "",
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
