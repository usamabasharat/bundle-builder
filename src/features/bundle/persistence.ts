import {
  catalog,
  isAutoIncluded,
  lineKeysFor,
  parseLineKey,
  productsById,
  quantityBounds,
  withIncludedItems,
} from "./catalog"
import type { Selection } from "./types"

const STORAGE_KEY = "bundle-builder:saved-system"
const VERSION = 1

interface SavedSystem extends Selection {
  version: number
  savedAt: string
}

const validKeys = new Set(catalog.products.flatMap(lineKeysFor))

/**
 * Stored data is untrusted: it may be stale (catalog changed), hand-edited,
 * or from another version. Keep only lines the catalog still knows, with
 * quantities clamped to each product's bounds.
 */
export function sanitize(raw: unknown): Selection | null {
  if (!raw || typeof raw !== "object") return null
  const { version, quantities, activeVariants } = raw as Partial<SavedSystem>
  if (version !== VERSION || !quantities || typeof quantities !== "object") return null

  const clean: Selection = { quantities: {}, activeVariants: {} }
  for (const [key, value] of Object.entries(quantities)) {
    const product = productsById.get(parseLineKey(key).productId)
    if (!product || isAutoIncluded(product) || !validKeys.has(key)) continue
    if (typeof value !== "number" || !Number.isFinite(value)) continue
    const { min, max } = quantityBounds(product)
    const quantity = Math.min(max, Math.max(min, Math.trunc(value)))
    if (quantity > 0) clean.quantities[key] = quantity
  }
  for (const [productId, variantId] of Object.entries(activeVariants ?? {})) {
    const product = productsById.get(productId)
    if (product?.variants?.some((v) => v.id === variantId)) {
      clean.activeVariants[productId] = variantId
    }
  }
  // Auto-included items are derived, never trusted from storage.
  clean.quantities = withIncludedItems(clean.quantities)
  return clean
}

export function loadSavedSystem(): Selection | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? sanitize(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

/** Returns false when storage is unavailable (private mode, quota). */
export function saveSystem(selection: Selection): boolean {
  const payload: SavedSystem = { ...selection, version: VERSION, savedAt: new Date().toISOString() }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

export function initialSelection(): Selection {
  return loadSavedSystem() ?? catalog.initialSelection
}
