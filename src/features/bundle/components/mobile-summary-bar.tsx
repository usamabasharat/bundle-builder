import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/money"
import { cn } from "@/lib/utils"
import { useSelection } from "../bundle-context"
import { reviewGroups, totals } from "../pricing"

interface MobileSummaryBarProps {
  /** Id of the review panel; the bar steps aside while it's on screen. */
  panelId: string
  onReview: () => void
}

/** Below the two-column breakpoint the review panel sits under the steps; keep the total in reach. */
export function MobileSummaryBar({ panelId, onReview }: MobileSummaryBarProps) {
  const t = totals(reviewGroups(useSelection()))
  const [panelVisible, setPanelVisible] = useState(false)

  useEffect(() => {
    const panel = document.getElementById(panelId)
    if (!panel) return
    const observer = new IntersectionObserver(([entry]) => setPanelVisible(entry.isIntersecting), {
      threshold: 0.05,
    })
    observer.observe(panel)
    return () => observer.disconnect()
  }, [panelId])

  return (
    <div
      inert={panelVisible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden",
        panelVisible && "translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
        <div className="leading-tight">
          <p className="text-[0.8125rem] text-muted-foreground">Total today</p>
          <p className="text-lg font-bold tracking-tight tabular">{formatMoney(t.total)}</p>
        </div>
        <Button size="lg" className="h-11 px-5 font-semibold" onClick={onReview}>
          Review system
        </Button>
      </div>
    </div>
  )
}
