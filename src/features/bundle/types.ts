export type StepIcon = "camera" | "shield" | "sensor" | "extras"

export interface Variant {
  id: string
  label: string
  /** CSS color shown in the chip swatch. */
  swatch: string
  /** Optional image override when this variant is active. */
  image?: string
}

export interface Product {
  id: string
  name: string
  description: string
  image: string
  learnMoreUrl: string
  price: number
  compareAtPrice?: number
  badge?: string
  variants?: Variant[]
  /** "monthly" prices render with a /mo suffix. */
  billing?: "monthly"
  maxQuantity?: number
  /**
   * Added automatically (quantity 1) while any of these products is in the
   * system, and removed when none are. Shoppers never set it by hand.
   */
  includedWith?: string[]
}

export interface Step {
  id: string
  title: string
  icon: StepIcon
  reviewLabel: string
  productIds: string[]
}

/** What we persist and what the UI renders from. */
export interface Selection {
  /** Keyed by line key: `productId` or `productId:variantId`. */
  quantities: Record<string, number>
  /** Variant currently shown on each product card. */
  activeVariants: Record<string, string>
}

export interface Catalog {
  currency: string
  financingMonths: number
  shipping: { label: string; price: number; compareAtPrice?: number }
  guarantee: { image: string; title: string; body: string }
  steps: Step[]
  reviewOrder: string[]
  products: Product[]
  initialSelection: Selection
}
