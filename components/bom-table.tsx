"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Trash2, Pencil, Check, X, PackageCheck } from "lucide-react"
import { updateBomItem, deleteBomItem, setBomItemOwned } from "@/app/actions/bom"
import { toast } from "sonner"

type BomItem = {
  id: string
  name: string
  quantity: number
  unit: string
  unitPriceSnapshot: number | null
  isStub: boolean
  isOwned: boolean
  addedByAi: boolean
  notes: string | null
}

type Props = {
  projectId: string
  items: BomItem[]
}

export function BomTable({ projectId, items }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function lineTotal(item: BomItem) {
    if (!item.unitPriceSnapshot) return null
    return item.unitPriceSnapshot * item.quantity
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteBomItem(id, projectId)
      toast.success("Item removed")
    })
  }

  function handleToggleOwned(item: BomItem) {
    startTransition(async () => {
      await setBomItemOwned(item.id, projectId, !item.isOwned)
      toast.success(item.isOwned ? "Marked as needed" : "Marked as on hand")
    })
  }

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead className="w-20 text-right">Qty</TableHead>
            <TableHead className="w-16">Unit</TableHead>
            <TableHead className="w-28 text-right">Unit Price</TableHead>
            <TableHead className="w-28 text-right">Line Total</TableHead>
            <TableHead className="w-20" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                No items yet — add one below.
              </TableCell>
            </TableRow>
          )}
          {items.map((item) =>
            editingId === item.id ? (
              <EditRow
                key={item.id}
                item={item}
                projectId={projectId}
                onCancel={() => setEditingId(null)}
                onSave={() => setEditingId(null)}
              />
            ) : (
              <TableRow key={item.id} className={item.isOwned ? "bg-emerald-50/40" : undefined}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className={`font-medium ${item.isOwned ? "line-through decoration-emerald-500/50" : ""}`}>
                      {item.name}
                    </span>
                    {item.isOwned && (
                      <Badge className="bg-emerald-100 text-emerald-800 text-xs hover:bg-emerald-100">
                        On hand
                      </Badge>
                    )}
                    {item.isStub && !item.isOwned && (
                      <Badge variant="secondary" className="text-xs">
                        Unpriced
                      </Badge>
                    )}
                    {item.addedByAi && (
                      <Badge variant="outline" className="text-xs">
                        AI
                      </Badge>
                    )}
                  </div>
                  {item.notes && (
                    <p className="text-xs text-muted-foreground mt-0.5">{item.notes}</p>
                  )}
                </TableCell>
                <TableCell className="text-right">{item.quantity}</TableCell>
                <TableCell className="text-muted-foreground">{item.unit}</TableCell>
                <TableCell className="text-right">
                  {item.isOwned ? (
                    <span className="text-muted-foreground">—</span>
                  ) : item.unitPriceSnapshot != null ? (
                    `$${item.unitPriceSnapshot.toFixed(2)}`
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {item.isOwned ? (
                    <span className="text-xs font-normal text-emerald-700">on hand</span>
                  ) : lineTotal(item) != null ? (
                    `$${lineTotal(item)!.toFixed(2)}`
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    <Button
                      size="icon"
                      variant="ghost"
                      className={`h-7 w-7 ${item.isOwned ? "text-emerald-600 hover:text-emerald-600" : ""}`}
                      title={item.isOwned ? "Marked as on hand — click to mark needed" : "Mark as on hand (already own it)"}
                      disabled={isPending}
                      onClick={() => handleToggleOwned(item)}
                    >
                      <PackageCheck className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      onClick={() => setEditingId(item.id)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      disabled={isPending}
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )
          )}
        </TableBody>
      </Table>
    </div>
  )
}

function EditRow({
  item,
  projectId,
  onCancel,
  onSave,
}: {
  item: BomItem
  projectId: string
  onCancel: () => void
  onSave: () => void
}) {
  const [isPending, startTransition] = useTransition()

  function handleSave(formData: FormData) {
    startTransition(async () => {
      await updateBomItem(item.id, projectId, formData)
      toast.success("Item updated")
      onSave()
    })
  }

  return (
    <TableRow className="bg-muted/40">
      <TableCell colSpan={3}>
        <div className="flex gap-2">
          <Input name="qty-display" defaultValue={item.name} disabled className="h-7 text-sm" />
        </div>
      </TableCell>
      <TableCell colSpan={3}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const fd = new FormData(e.currentTarget)
            handleSave(fd)
          }}
          className="flex gap-2 items-center justify-end"
        >
          <input type="hidden" name="name" value={item.name} />
          <Input
            name="quantity"
            type="number"
            step="any"
            min="0"
            defaultValue={item.quantity}
            className="h-7 text-sm w-20 text-right"
            required
          />
          <Input
            name="unitPrice"
            type="number"
            step="0.01"
            min="0"
            defaultValue={item.unitPriceSnapshot ?? ""}
            placeholder="price"
            className="h-7 text-sm w-24 text-right"
          />
          <Input
            name="notes"
            defaultValue={item.notes ?? ""}
            placeholder="notes"
            className="h-7 text-sm w-32"
          />
          <Button size="icon" variant="ghost" className="h-7 w-7" type="submit" disabled={isPending}>
            <Check className="w-3.5 h-3.5" />
          </Button>
          <Button size="icon" variant="ghost" className="h-7 w-7" type="button" onClick={onCancel}>
            <X className="w-3.5 h-3.5" />
          </Button>
        </form>
      </TableCell>
    </TableRow>
  )
}
