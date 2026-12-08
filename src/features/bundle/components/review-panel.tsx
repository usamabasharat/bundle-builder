import { useState } from "react"
import { TruckIcon } from "lucide-react"
import { toast } from "sonner"
import { Price } from "@/components/price"
import { QuantityStepper } from "@/components/quantity-stepper"
import { Button } from "@/components/ui/button"
import { formatMoney } from "@/lib/money"
import { useBundleDispatch, useSelection } from "../bundle-context"
import { catalog, isAutoIncluded, stepperBounds } from "../catalog"
import { saveSystem } from "../persistence"
import { reviewGroups, totals, type ReviewLine } from "../pricing"
import { CheckoutDialog } from "./checkout-dialog"

export function ReviewPanel({ id }: { id?: string }) {
  const selection = useSelection()
  const groups = reviewGroups(selection)
  const t = totals(groups)
  const itemCount = groups.reduce((n, g) => n + g.lines.reduce((m, l) => m + l.quantity, 0), 0)
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  function handleSave() {
    if (saveSystem(selection)) {
      toast.success("System saved", { description: "It will be here when you come back on this device." })
    } else {
      toast.error("Couldn't save your system", {
        description: "This browser is blocking storage. Turn off private browsing and try again.",
      })
    }
  }

  return (
    <section
      id={id}
      aria-labelledby="review-title"
      className="flex scroll-mt-4 flex-col rounded-2xl bg-card ring-1 ring-border lg:max-h-[calc(100dvh-3rem)]"
    >
      <div className="px-5 pt-5 sm:px-6 sm:pt-6">
        <h2
          id="review-title"
          tabIndex={-1}
          className="text-2xl leading-tight font-semibold tracking-tight outline-none"
        >
          Your security system
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Everything you've picked, in one place. Change quantities here or in the steps.
        </p>
      </div>

      {/* Lines scroll; the total and checkout stay in view on short screens. */}
      <div className="min-h-0 flex-1 overscroll-contain px-5 sm:px-6 lg:overflow-y-auto">
        {groups.length === 0 ? (
          <p className="mt-6 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
            Nothing here yet. Add a camera in step 1 to start your system.
          </p>
        ) : (
          <div className="mt-5 divide-y divide-border border-t border-border">
            {groups.map((group) => (
              <section key={group.stepId} aria-label={group.label} className="py-4">
                <h3 className="mb-2 text-[0.8125rem] font-medium text-muted-foreground">{group.label}</h3>
                <ul className="flex flex-col gap-3">
                  {group.lines.map((line) => (
                    <ReviewLineItem key={line.key} line={line} />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <div className="flex items-center gap-3 border-y border-border py-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-muted">
            <TruckIcon className="size-5 text-signal-ink" aria-hidden strokeWidth={1.75} />
          </span>
          <span className="flex-1 text-sm font-medium">{catalog.shipping.label}</span>
          <Price amount={catalog.shipping.price} compareAt={catalog.shipping.compareAtPrice} className="text-sm" />
        </div>

        <div className="flex items-center gap-4 pt-5 pb-4">
          <img
            decoding="async"
            src={catalog.guarantee.image}
            alt="100% satisfaction guarantee seal"
            width={72}
            height={72}
            className="size-18 shrink-0"
          />
          <div>
            <p className="text-sm font-semibold">{catalog.guarantee.title}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{catalog.guarantee.body}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-border px-5 pt-4 pb-5 sm:px-6 sm:pb-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-sm font-medium">Total today</p>
          <p className="text-right leading-none tabular" aria-live="polite">
            {t.savings > 0 && (
              <s className="mr-2 text-sm text-muted-foreground">
                <span className="sr-only">Was </span>
                {formatMoney(t.compareAtTotal)}
              </s>
            )}
            <span className="text-[1.75rem] font-bold tracking-tight">
              <span className="sr-only">Total </span>
              {formatMoney(t.total)}
            </span>
          </p>
        </div>
        {t.total > 0 && (
          <p className="mt-1.5 text-right text-[0.8125rem] text-muted-foreground">
            or <span className="font-medium text-foreground tabular">{formatMoney(t.monthly)}/mo</span> for{" "}
            {catalog.financingMonths} months
          </p>
        )}
        {t.savings > 0 && (
          <p className="mt-3 rounded-lg bg-signal-wash px-3 py-2 text-sm font-medium text-signal-ink">
            You're saving <span className="tabular">{formatMoney(t.savings)}</span> on this system.
          </p>
        )}

        <Button
          size="lg"
          className="mt-4 h-12 w-full text-base font-semibold"
          disabled={itemCount === 0}
          onClick={() => setCheckoutOpen(true)}
        >
          Checkout
        </Button>
        <button
          type="button"
          onClick={handleSave}
          className="mx-auto mt-2 block rounded-sm px-2 py-1 text-sm font-medium text-muted-foreground underline underline-offset-3 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          Save my system for later
        </button>
      </div>

      <CheckoutDialog open={checkoutOpen} onOpenChange={setCheckoutOpen} itemCount={itemCount} total={t.total} />
    </section>
  )
}

function ReviewLineItem({ line }: { line: ReviewLine }) {
  const dispatch = useBundleDispatch()
  const { product, variant, quantity } = line
  const { min, max } = stepperBounds(product, quantity)
  const label = variant ? `${product.name}, ${variant.label}` : product.name

  return (
    <li className="grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[2.75rem_minmax(0,1fr)_auto_4.75rem]">
      <img
        decoding="async"
        src={variant?.image ?? product.image}
        alt=""
        width={44}
        height={44}
        className="size-11 rounded-lg bg-muted object-contain p-1"
      />
      <div className="min-w-0">
        <p className="text-sm leading-snug font-medium">{product.name}</p>
        {(variant || isAutoIncluded(product)) && (
          <p className="text-[0.8125rem] text-muted-foreground">{variant ? variant.label : "Included with sensors"}</p>
        )}
      </div>
      <QuantityStepper
        size="sm"
        value={quantity}
        min={min}
        max={max}
        label={label}
        onChange={(q) => dispatch({ type: "setQuantity", key: line.key, quantity: q })}
        className="col-start-2 row-start-2 justify-self-start sm:col-start-auto sm:row-start-auto"
      />
      <Price
        amount={line.total}
        compareAt={line.compareAtTotal}
        monthly={product.billing === "monthly"}
        className="col-start-3 row-span-2 row-start-1 self-center text-sm sm:col-start-auto sm:row-span-1 sm:row-start-auto"
      />
    </li>
  )
}
