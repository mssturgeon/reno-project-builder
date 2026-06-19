"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { submitPrice } from "@/app/actions/materials"
import { toast } from "sonner"
import { DollarSign } from "lucide-react"

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","FL","GA",
  "HI","ID","IL","IN","IA","KS","KY","LA","ME","MD",
  "MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC",
  "SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
]

type Props = {
  materialId: string
  materialName: string
}

export function SubmitPriceDialog({ materialId, materialName }: Props) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await submitPrice(materialId, formData)
      toast.success("Price submitted — thanks!")
      setOpen(false)
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button size="sm" variant="ghost" className="h-7 text-xs" />
        }
      >
        <DollarSign className="w-3 h-3 mr-1" />
        Submit Price
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Submit a Price</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground -mt-2">{materialName}</p>
        <form action={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="unitPrice">Unit Price ($)</Label>
            <Input
              id="unitPrice"
              name="unitPrice"
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g. 4.99"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="store">Store (optional)</Label>
            <Input id="store" name="store" placeholder="e.g. Menards, Home Depot" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="state">State (optional)</Label>
            <Select name="state">
              <SelectTrigger id="state">
                <SelectValue placeholder="Select state…" />
              </SelectTrigger>
              <SelectContent>
                {US_STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-3">
            <Button type="submit" className="flex-1" disabled={isPending}>
              Submit
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
