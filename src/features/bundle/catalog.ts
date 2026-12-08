import data from "@/data/catalog.json"
import type { Catalog, Product, Step } from "./types"

export const catalog = data as Catalog

export const productsById: ReadonlyMap<string, Product> = new Map(
  catalog.products.map((p) => [p.id, p]),
)

export const stepsById: ReadonlyMap<string, Step> = new Map(
  catalog.steps.map((s) => [s.id, s]),
)

export function lineKey(productId: string, variantId?: string): string {
  return variantId ? `${productId}:${variantId}` : productId
}

export function parseLineKey(key: string): { productId: string; variantId?: string } {
  const [productId, variantId] = key.split(":")
  return { productId, variantId }
}

/** Every line key the catalog can produce; used to validate stored data. */
export function lineKeysFor(product: Product): string[] {
  return product.variants?.length
    ? product.variants.map((v) => lineKey(product.id, v.id))
    : [product.id]
}

export function activeVariantId(
  product: Product,
  activeVariants: Record<string, string>,
): string | undefined {
  if (!product.variants?.length) return undefined
  const chosen = activeVariants[product.id]
  return product.variants.some((v) => v.id === chosen) ? chosen : product.variants[0].id
}

export function quantityBounds(product: Product): { min: number; max: number } {
  if (product.required) return { min: 1, max: 1 }
  return { min: 0, max: product.maxQuantity ?? 99 }
}
