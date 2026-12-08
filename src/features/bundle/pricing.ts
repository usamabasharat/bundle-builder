import { catalog, lineKeysFor, parseLineKey, productsById, stepsById } from "./catalog"
import type { Product, Selection, Variant } from "./types"

export interface ReviewLine {
  key: string
  product: Product
  variant?: Variant
  quantity: number
  total: number
  compareAtTotal: number
}

export interface ReviewGroup {
  stepId: string
  label: string
  lines: ReviewLine[]
}

export interface Totals {
  total: number
  compareAtTotal: number
  savings: number
  monthly: number
}

/** Money math in cents so 0.1 + 0.2 never leaks into a price. */
const cents = (n: number) => Math.round(n * 100)
const dollars = (c: number) => c / 100

export function buildLine(key: string, quantity: number): ReviewLine | null {
  const { productId, variantId } = parseLineKey(key)
  const product = productsById.get(productId)
  if (!product) return null
  const variant = product.variants?.find((v) => v.id === variantId)
  return {
    key,
    product,
    variant,
    quantity,
    total: dollars(cents(product.price) * quantity),
    compareAtTotal: dollars(cents(product.compareAtPrice ?? product.price) * quantity),
  }
}

/** Lines in catalog order, grouped the way the review panel lists them. */
export function reviewGroups({ quantities }: Selection): ReviewGroup[] {
  return catalog.reviewOrder.flatMap((stepId) => {
    const step = stepsById.get(stepId)
    if (!step) return []
    const lines = step.productIds.flatMap((productId) => {
      const product = productsById.get(productId)
      if (!product) return []
      return lineKeysFor(product).flatMap((key) => {
        const quantity = quantities[key] ?? 0
        const line = quantity > 0 ? buildLine(key, quantity) : null
        return line ? [line] : []
      })
    })
    return lines.length ? [{ stepId, label: step.reviewLabel, lines }] : []
  })
}

export function totals(groups: ReviewGroup[]): Totals {
  const lines = groups.flatMap((g) => g.lines)
  const total = lines.reduce((sum, l) => sum + cents(l.total), 0) + cents(catalog.shipping.price)
  const compareAt = lines.reduce((sum, l) => sum + cents(l.compareAtTotal), 0) + cents(catalog.shipping.price)
  return {
    total: dollars(total),
    compareAtTotal: dollars(compareAt),
    savings: dollars(compareAt - total),
    monthly: dollars(Math.ceil(total / catalog.financingMonths)),
  }
}

/** Distinct products in a step with any variant above zero. */
export function selectedCount(stepId: string, { quantities }: Selection): number {
  const step = stepsById.get(stepId)
  if (!step) return 0
  return step.productIds.filter((id) => {
    const product = productsById.get(id)
    return product ? lineKeysFor(product).some((k) => (quantities[k] ?? 0) > 0) : false
  }).length
}
