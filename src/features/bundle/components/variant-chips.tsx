import { cn } from "@/lib/utils"
import { lineKey } from "../catalog"
import type { Variant } from "../types"

interface VariantChipsProps {
  productId: string
  productName: string
  variants: Variant[]
  activeId: string
  quantities: Record<string, number>
  onSelect: (variantId: string) => void
}

/**
 * Native radios: arrow keys, focus and form semantics come for free.
 * Variants already in the system show their count, so switching the card
 * to another color never hides what you've added.
 */
export function VariantChips({ productId, productName, variants, activeId, quantities, onSelect }: VariantChipsProps) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">{productName} color</legend>
      {variants.map((variant) => {
        const count = quantities[lineKey(productId, variant.id)] ?? 0
        const checked = variant.id === activeId
        return (
          <label
            key={variant.id}
            className={cn(
              "relative flex h-9 cursor-pointer items-center gap-2 rounded-lg border bg-card pr-3 pl-2 text-sm transition-[border-color,color,scale] duration-150 select-none active:scale-[0.97]",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              checked
                ? "border-foreground text-foreground"
                : "border-border text-muted-foreground hover:border-slate hover:text-foreground",
            )}
          >
            <input
              type="radio"
              name={`${productId}-variant`}
              value={variant.id}
              checked={checked}
              onChange={() => onSelect(variant.id)}
              className="sr-only"
            />
            <span
              aria-hidden
              className="size-4 rounded-full ring-1 ring-black/15 ring-inset"
              style={{ backgroundColor: variant.swatch }}
            />
            {variant.label}
            {count > 0 && (
              <span className="-mr-1 rounded-full bg-signal-wash px-1.5 text-xs font-semibold text-signal-ink tabular">
                <span className="sr-only">, </span>
                {count}
                <span className="sr-only"> in your system</span>
              </span>
            )}
          </label>
        )
      })}
    </fieldset>
  )
}
