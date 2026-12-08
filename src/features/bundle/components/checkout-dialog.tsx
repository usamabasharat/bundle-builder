import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatMoney } from "@/lib/money"

interface CheckoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itemCount: number
  total: number
}

/** Checkout has nowhere to go in this prototype; confirm what would be ordered. */
export function CheckoutDialog({ open, onOpenChange, itemCount, total }: CheckoutDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg tracking-tight">Your system is ready</DialogTitle>
          <DialogDescription>
            {itemCount} {itemCount === 1 ? "item" : "items"}, {formatMoney(total)} today. Payment isn't connected in
            this prototype, so nothing has been charged.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button className="h-10 px-4" />}>Back to my system</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
