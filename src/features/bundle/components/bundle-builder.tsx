import { useRef, useState } from "react"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSelection } from "../bundle-context"
import { catalog, productsById } from "../catalog"
import { selectedCount } from "../pricing"
import { ProductCard } from "./product-card"
import { StepIcon } from "./step-icon"

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * The four steps hang off a vertical "wire", like devices on a hub.
 * A step's node lights up once something from it is in the system.
 */
export function BundleBuilder({ onReview }: { onReview: () => void }) {
  const selection = useSelection()
  const [open, setOpen] = useState<string[]>([catalog.steps[0].id])
  const triggers = useRef(new Map<string, HTMLButtonElement>())
  const total = catalog.steps.length

  function goTo(stepId: string) {
    setOpen([stepId])
    // Wait for the previous panel to start collapsing so we scroll to where the header lands.
    requestAnimationFrame(() => {
      const trigger = triggers.current.get(stepId)
      trigger?.focus({ preventScroll: true })
      trigger?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" })
    })
  }

  return (
    <Accordion value={open} onValueChange={(value) => setOpen(value as string[])} className="gap-0">
      {catalog.steps.map((step, index) => {
        const count = selectedCount(step.id, selection)
        const isOpen = open.includes(step.id)
        const next = catalog.steps[index + 1]
        const isLast = index === total - 1

        return (
          <AccordionItem key={step.id} value={step.id} className="relative pl-10 not-last:border-b-0 sm:pl-12">
            {/* wire */}
            <span
              aria-hidden
              className={cn(
                "absolute left-[11px] w-0.5 bg-border sm:left-[15px]",
                index === 0 ? "top-9" : "top-0",
                isLast ? "h-9" : "bottom-0",
              )}
            />
            {/* node */}
            <span
              aria-hidden
              className={cn(
                "absolute top-[30px] left-[4px] grid size-4 place-items-center rounded-full border-2 bg-background transition-colors duration-300 sm:left-[8px]",
                count > 0 ? "border-signal" : isOpen ? "border-foreground" : "border-input",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full transition-all duration-300",
                  count > 0
                    ? "scale-100 bg-signal shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-signal)_18%,transparent)]"
                    : "scale-0",
                )}
              />
            </span>

            <AccordionTrigger
              ref={(el) => {
                if (el) triggers.current.set(step.id, el)
                else triggers.current.delete(step.id)
              }}
              className={cn(
                "scroll-mt-4 items-center gap-3 rounded-lg py-5 hover:no-underline",
                "**:data-[slot=accordion-trigger-icon]:ml-0 **:data-[slot=accordion-trigger-icon]:size-5 **:data-[slot=accordion-trigger-icon]:text-foreground",
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="text-[0.8125rem] font-medium text-muted-foreground">
                  Step {index + 1} of {total}
                </span>
                <span className="flex items-center gap-2.5">
                  <StepIcon name={step.icon} className="size-6 shrink-0 text-muted-foreground" />
                  <span className="text-lg leading-tight font-semibold tracking-tight text-balance sm:text-2xl">
                    {step.title}
                  </span>
                </span>
              </span>
              {(isOpen || count > 0) && (
                <span
                  className={cn("text-sm font-medium tabular", count > 0 ? "text-signal-ink" : "text-muted-foreground")}
                >
                  {count} selected
                </span>
              )}
            </AccordionTrigger>

            <AccordionContent className="pb-8">
              <div className="@container p-0.5">
                <div className="grid gap-3 @xl:grid-cols-2 @xl:[&>*:last-child:nth-child(odd)]:col-span-2 @xl:[&>*:last-child:nth-child(odd)]:mx-auto @xl:[&>*:last-child:nth-child(odd)]:w-[calc(50%-0.375rem)]">
                  {step.productIds.map((id) => {
                    const product = productsById.get(id)
                    return product ? <ProductCard key={id} product={product} /> : null
                  })}
                </div>
              </div>
              <div className="mt-6 flex justify-center">
                {next ? (
                  <Button variant="outline" size="lg" className="h-11 px-5 text-sm" onClick={() => goTo(next.id)}>
                    Next: {next.title}
                  </Button>
                ) : (
                  <Button variant="outline" size="lg" className="h-11 px-5 text-sm" onClick={onReview}>
                    Review my system
                  </Button>
                )}
              </div>
            </AccordionContent>
            {!isLast && <div aria-hidden className="h-px bg-border" />}
          </AccordionItem>
        )
      })}
    </Accordion>
  )
}
