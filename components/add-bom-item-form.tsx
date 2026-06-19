"use client"

import { useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { addBomItem } from "@/app/actions/bom"
import { toast } from "sonner"
import { Plus } from "lucide-react"

type Material = {
  id: string
  name: string
  unit: string
  resolvedPrice: number | null
}

type Props = {
  projectId: string
  materials: Material[]
  locationState: string | null
}

export function AddBomItemForm({ projectId, materials, locationState }: Props) {
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await addBomItem(projectId, formData)
      const form = document.getElementById("add-bom-form") as HTMLFormElement
      form?.reset()
      toast.success("Item added")
    })
  }

  return (
    <form
      id="add-bom-form"
      action={handleSubmit}
      className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-2 items-end"
    >
      <div className="space-y-1">
        <Label className="text-xs">Item Name</Label>
        <Input name="name" placeholder="e.g. Cedar board 2x6x8" required className="h-8 text-sm" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Qty</Label>
        <Input
          name="quantity"
          type="number"
          step="any"
          min="0.001"
          defaultValue="1"
          required
          className="h-8 text-sm w-20"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Unit</Label>
        <Input name="unit" placeholder="each" defaultValue="each" required className="h-8 text-sm w-20" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Unit Price ($)</Label>
        <Input
          name="unitPrice"
          type="number"
          step="0.01"
          min="0"
          placeholder="leave blank if unknown"
          className="h-8 text-sm w-32"
        />
      </div>
      <Button type="submit" size="sm" disabled={isPending} className="h-8">
        <Plus className="w-3.5 h-3.5 mr-1" />
        Add
      </Button>
    </form>
  )
}
