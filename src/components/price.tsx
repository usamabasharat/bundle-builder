import { cn } from "@/lib/utils"
import { formatMoney } from "@/lib/money"

interface PriceProps {
  amount: number
  compareAt?: number
  monthly?: boolean
  /** "stack" puts the compare-at price above, "inline" beside. */
  layout?: "stack" | "inline"
  className?: string
}

export function Price({ amount, compareAt, monthly, layout = "stack", className }: PriceProps) {
  const suffix = monthly ? "/mo" : ""
  const showCompare = compareAt !== undefined && compareAt > amount
  return (
    <p
      className={cn(
        "flex leading-tight tabular",
        layout === "stack" ? "flex-col items-end" : "items-baseline gap-2",
        className,
      )}
    >
      {showCompare && (
        <s className="text-[0.8125rem] text-muted-foreground decoration-1">
          <span className="sr-only">Was </span>
          {formatMoney(compareAt)}
          {suffix}
        </s>
      )}
      <span className={cn("font-semibold", amount === 0 ? "text-signal-ink" : "text-foreground")}>
        {showCompare && <span className="sr-only">now </span>}
        {amount === 0 ? "Free" : `${formatMoney(amount)}${suffix}`}
      </span>
    </p>
  )
}
