import { Toaster } from "@/components/ui/sonner"
import { BundleProvider } from "@/features/bundle/bundle-provider"
import { BundleBuilder } from "@/features/bundle/components/bundle-builder"
import { MobileSummaryBar } from "@/features/bundle/components/mobile-summary-bar"
import { ReviewPanel } from "@/features/bundle/components/review-panel"

const REVIEW_ID = "your-system"

function scrollToReview() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const panel = document.getElementById(REVIEW_ID)
  panel?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
  panel?.querySelector("h2")?.focus({ preventScroll: true })
}

export default function App() {
  return (
    <BundleProvider>
      <div className="min-h-dvh pb-24 lg:pb-0">
        <main className="mx-auto max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8 lg:py-6">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-12">
            <div>
              <header className="mb-6 max-w-2xl sm:mb-8 lg:pt-6 lg:pl-12">
                <h1 className="text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-4xl">
                  Build your security system
                </h1>
                <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                  Pick cameras, a plan, sensors and extras. Your total updates as you go.
                </p>
              </header>
              <BundleBuilder onReview={scrollToReview} />
            </div>
            <aside className="lg:sticky lg:top-6">
              <ReviewPanel id={REVIEW_ID} />
            </aside>
          </div>
        </main>
        <MobileSummaryBar panelId={REVIEW_ID} onReview={scrollToReview} />
      </div>
      <Toaster position="top-center" />
    </BundleProvider>
  )
}
