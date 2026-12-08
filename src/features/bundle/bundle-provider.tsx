import { useReducer, type ReactNode } from "react"
import { DispatchContext, SelectionContext } from "./bundle-context"
import { bundleReducer } from "./bundle-reducer"
import { initialSelection } from "./persistence"

export function BundleProvider({ children }: { children: ReactNode }) {
  const [selection, dispatch] = useReducer(bundleReducer, undefined, initialSelection)
  return (
    <DispatchContext value={dispatch}>
      <SelectionContext value={selection}>{children}</SelectionContext>
    </DispatchContext>
  )
}
