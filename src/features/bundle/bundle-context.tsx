import { createContext, use, useReducer, type Dispatch, type ReactNode } from "react"
import { bundleReducer, type BundleAction } from "./bundle-reducer"
import { initialSelection } from "./persistence"
import type { Selection } from "./types"

const SelectionContext = createContext<Selection | null>(null)
const DispatchContext = createContext<Dispatch<BundleAction> | null>(null)

export function BundleProvider({ children }: { children: ReactNode }) {
  const [selection, dispatch] = useReducer(bundleReducer, undefined, initialSelection)
  return (
    <DispatchContext value={dispatch}>
      <SelectionContext value={selection}>{children}</SelectionContext>
    </DispatchContext>
  )
}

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
