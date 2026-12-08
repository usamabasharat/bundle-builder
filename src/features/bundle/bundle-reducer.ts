import { isAutoIncluded, parseLineKey, productsById, quantityBounds, withIncludedItems } from "./catalog"
import type { Selection } from "./types"

export type BundleAction =
  | { type: "setQuantity"; key: string; quantity: number }
  | { type: "selectVariant"; productId: string; variantId: string }

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export function bundleReducer(state: Selection, action: BundleAction): Selection {
  switch (action.type) {
    case "setQuantity": {
      const product = productsById.get(parseLineKey(action.key).productId)
      if (!product || isAutoIncluded(product) || !Number.isFinite(action.quantity)) return state
      const { min, max } = quantityBounds(product)
      const quantity = clamp(Math.trunc(action.quantity), min, max)
      if ((state.quantities[action.key] ?? 0) === quantity) return state

      const quantities = { ...state.quantities }
      if (quantity === 0) delete quantities[action.key]
      else quantities[action.key] = quantity
      return { ...state, quantities: withIncludedItems(quantities) }
    }
    case "selectVariant": {
      // Switching variants never touches quantities: each variant keeps its own count.
      if (state.activeVariants[action.productId] === action.variantId) return state
      return {
        ...state,
        activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
      }
    }
  }
}
