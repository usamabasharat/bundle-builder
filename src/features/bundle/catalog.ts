import data from "@/data/catalog.json"
import type { Catalog, Product, Step } from "./types"

export const catalog = data as Catalog

export const productsById: ReadonlyMap<string, Product> = new Map(catalog.products.map((p) => [p.id, p]))

export const stepsById: ReadonlyMap<string, Step> = new Map(catalog.steps.map((s) => [s.id, s]))

export function lineKey(productId: string, variantId?: string): string {
  return variantId ? `${productId}:${variantId}` : productId
}

export function parseLineKey(key: string): { productId: string; variantId?: string } {
  const [productId, variantId] = key.split(":")
  return { productId, variantId }
}

/** Every line key the catalog can produce; used to validate stored data. */
export function lineKeysFor(product: Product): string[] {
  return product.variants?.length ? product.variants.map((v) => lineKey(product.id, v.id)) : [product.id]
}

export function activeVariantId(product: Product, activeVariants: Record<string, string>): string | undefined {
  if (!product.variants?.length) return undefined
  const chosen = activeVariants[product.id]
  return product.variants.some((v) => v.id === chosen) ? chosen : product.variants[0].id
}

export function quantityBounds(product: Product): { min: number; max: number } {
  return { min: 0, max: product.maxQuantity ?? 99 }
}

export function isAutoIncluded(product: Product): boolean {
  return Boolean(product.includedWith?.length)
}

/** Stepper limits for a line: auto-included items are locked at their current count. */
export function stepperBounds(product: Product, quantity: number): { min: number; max: number } {
  return isAutoIncluded(product) ? { min: quantity, max: quantity } : quantityBounds(product)
}

function inSystem(productId: string, quantities: Record<string, number>): boolean {
  const product = productsById.get(productId)
  return product ? lineKeysFor(product).some((k) => (quantities[k] ?? 0) > 0) : false
}

/** Add or drop auto-included items (e.g. the sensor hub) to match what's in the system. */
export function withIncludedItems(quantities: Record<string, number>): Record<string, number> {
  let next = quantities
  for (const product of catalog.products) {
    if (!product.includedWith) continue
    const needed = product.includedWith.some((id) => inSystem(id, quantities))
    if (needed === (quantities[product.id] ?? 0) > 0) continue
    next = { ...next }
    if (needed) next[product.id] = 1
    else delete next[product.id]
  }
  return next
}
