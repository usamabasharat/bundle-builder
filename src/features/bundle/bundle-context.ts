import { createContext, use, type Dispatch } from "react"
import type { BundleAction } from "./bundle-reducer"
import type { Selection } from "./types"

export const SelectionContext = createContext<Selection | null>(null)
export const DispatchContext = createContext<Dispatch<BundleAction> | null>(null)

export function useSelection(): Selection {
  const value = use(SelectionContext)
  if (!value) throw new Error("useSelection must be used inside <BundleProvider>")
  return value
}

export function useBundleDispatch(): Dispatch<BundleAction> {
  const value = use(DispatchContext)
  if (!value) throw new Error("useBundleDispatch must be used inside <BundleProvider>")
  return value
}
