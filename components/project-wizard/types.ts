export type WizardData = {
  name: string
  projectType: string
  description: string
  dimensions: Record<string, string>
  materialPreference: string
  locality: string
  locationState: string
  locationZip: string
  budgetEstimate: string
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
  locality: "",
  locationState: "",
  locationZip: "",
  budgetEstimate: "",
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
