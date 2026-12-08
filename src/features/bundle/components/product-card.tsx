import { CheckIcon } from "lucide-react"
import { Price } from "@/components/price"
import { QuantityStepper } from "@/components/quantity-stepper"
import { cn } from "@/lib/utils"
import { useBundleDispatch, useSelection } from "../bundle-context"
import { activeVariantId, isAutoIncluded, lineKey, lineKeysFor, stepperBounds } from "../catalog"
import type { Product } from "../types"
import { VariantChips } from "./variant-chips"

export function ProductCard({ product }: { product: Product }) {
  const { quantities, activeVariants } = useSelection()
  const dispatch = useBundleDispatch()

  const variantId = activeVariantId(product, activeVariants)
  const variant = product.variants?.find((v) => v.id === variantId)
  const key = lineKey(product.id, variantId)
  const quantity = quantities[key] ?? 0
  const { min, max } = stepperBounds(product, quantity)
  // Selected = this product is in the system in any color, not just the one on screen.
  const inSystem = lineKeysFor(product).some((k) => (quantities[k] ?? 0) > 0)
  const titleId = `${product.id}-title`

  return (
    // Container query: the card lays itself out by its own width, not the viewport's.
    <div className="@container">
      <article
        aria-labelledby={titleId}
        className={cn(
          "relative flex h-full flex-col gap-4 rounded-xl bg-card p-4 ring-1 @md:flex-row @md:gap-5 @md:p-5",
          inSystem ? "ring-2 ring-signal" : "ring-border",
        )}
      >
        {inSystem && (
          <span className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-signal text-white">
            <CheckIcon className="size-3.5" strokeWidth={3} aria-hidden />
            <span className="sr-only">In your system</span>
          </span>
        )}

        <div className="relative shrink-0 @md:w-28">
          {product.badge && (
            <span className="absolute -top-1 -left-1 z-10 rounded-md bg-porch px-1.5 py-0.5 text-xs font-semibold text-night">
              {product.badge}
            </span>
          )}
          <img
            decoding="async"
            src={variant?.image ?? product.image}
            alt=""
            width={112}
            height={112}
            loading="lazy"
            className="mx-auto mt-2 aspect-square w-32 object-contain @md:mt-4 @md:w-full"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="@md:pr-6">
            <h3 id={titleId} className="text-[1.0625rem] leading-snug font-semibold tracking-tight">
              {product.name}
            </h3>
            {isAutoIncluded(product) && (
              <p className="mt-0.5 text-xs font-medium text-muted-foreground">Added automatically with sensors</p>
            )}
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {product.description}{" "}
              <a
                href={product.learnMoreUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium whitespace-nowrap text-foreground underline underline-offset-3 hover:text-signal-ink"
              >
                Learn more<span className="sr-only"> about {product.name} (opens in a new tab)</span>
              </a>
            </p>
          </div>

          {product.variants && variantId ? (
            <VariantChips
              productId={product.id}
              productName={product.name}
              variants={product.variants}
              activeId={variantId}
              quantities={quantities}
              onSelect={(id) => dispatch({ type: "selectVariant", productId: product.id, variantId: id })}
            />
          ) : null}

          <div className="mt-auto flex items-end justify-between gap-3">
            <QuantityStepper
              value={quantity}
              min={min}
              max={max}
              label={variant ? `${product.name}, ${variant.label}` : product.name}
              onChange={(q) => dispatch({ type: "setQuantity", key, quantity: q })}
            />
            <Price
              amount={product.price}
              compareAt={product.compareAtPrice}
              monthly={product.billing === "monthly"}
              className="text-lg"
            />
          </div>
        </div>
      </article>
    </div>
  )
}
