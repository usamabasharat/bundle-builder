import { MinusIcon, PlusIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  /** Names the item for screen readers, e.g. "Wyze Cam v4, White". */
  label: string
  size?: "md" | "sm"
  className?: string
}

export function QuantityStepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
  size = "md",
  className,
}: QuantityStepperProps) {
  const button = cn(
    "grid place-items-center rounded-md text-foreground transition-[background-color,scale] duration-150 active:scale-90",
    "hover:bg-fog active:bg-input focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
    "disabled:cursor-not-allowed disabled:text-input disabled:hover:bg-transparent",
    size === "md" ? "size-9" : "size-8",
  )
  return (
    <div
      role="group"
      aria-label={`${label} quantity`}
      className={cn("inline-flex items-center rounded-lg border border-border bg-card p-0.5", className)}
    >
      <button
        type="button"
        className={button}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Remove one ${label}`}
      >
        <MinusIcon className="size-4" aria-hidden />
      </button>
      <output
        aria-live="polite"
        className={cn(
          "text-center font-semibold tabular",
          size === "md" ? "w-8 text-base" : "w-7 text-sm",
          value === 0 && "text-muted-foreground",
        )}
      >
        {value}
      </output>
      <button
        type="button"
        className={button}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Add one ${label}`}
      >
        <PlusIcon className="size-4" aria-hidden />
      </button>
    </div>
  )
}
