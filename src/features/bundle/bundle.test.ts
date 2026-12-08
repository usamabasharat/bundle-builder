import { describe, expect, it } from "vitest"
import { bundleReducer } from "./bundle-reducer"
import { catalog } from "./catalog"
import { sanitize } from "./persistence"
import { reviewGroups, selectedCount, totals } from "./pricing"
import type { Selection } from "./types"

const empty: Selection = { quantities: {}, activeVariants: {} }

describe("variants", () => {
  it("tracks each variant separately and keeps them all in the review", () => {
    let s = bundleReducer(empty, { type: "setQuantity", key: "cam-v4:white", quantity: 2 })
    s = bundleReducer(s, { type: "selectVariant", productId: "cam-v4", variantId: "black" })
    expect(s.quantities["cam-v4:black"]).toBeUndefined() // stepper reads 0
    expect(s.quantities["cam-v4:white"]).toBe(2) // untouched

    s = bundleReducer(s, { type: "setQuantity", key: "cam-v4:black", quantity: 1 })
    const lines = reviewGroups(s).flatMap((g) => g.lines.map((l) => [l.key, l.quantity]))
    expect(lines).toEqual([
      ["cam-v4:white", 2],
      ["cam-v4:black", 1],
    ])
    expect(selectedCount("cameras", s)).toBe(1) // one distinct product
  })
})

describe("quantity bounds", () => {
  it("clamps at zero and at the plan max", () => {
    let s = bundleReducer(empty, { type: "setQuantity", key: "duo-cam-doorbell", quantity: -3 })
    expect(s.quantities["duo-cam-doorbell"]).toBeUndefined()
    s = bundleReducer(s, { type: "setQuantity", key: "cam-unlimited", quantity: 4 })
    expect(s.quantities["cam-unlimited"]).toBe(1)
  })

  it("adds the hub with the first sensor, locks it, and drops it with the last", () => {
    let s = bundleReducer(empty, { type: "setQuantity", key: "sense-motion-sensor", quantity: 1 })
    expect(s.quantities["sense-hub"]).toBe(1)
    s = bundleReducer(s, { type: "setQuantity", key: "sense-hub", quantity: 0 })
    expect(s.quantities["sense-hub"]).toBe(1)
    s = bundleReducer(s, { type: "setQuantity", key: "sense-motion-sensor", quantity: 0 })
    expect(s.quantities).toEqual({})
  })
})

describe("totals", () => {
  it("prices the seeded system in cents-exact dollars", () => {
    const t = totals(reviewGroups(catalog.initialSelection))
    // 27.98 + 2×34.98 + 2×29.99 + 0 + 2×20.98 + 9.99
    expect(t.total).toBe(209.87)
    expect(t.compareAtTotal).toBe(260.79)
    expect(t.savings).toBe(50.92)
    expect(t.monthly).toBe(17.49)
  })
})

describe("persistence", () => {
  it("drops unknown lines, clamps quantities, and re-derives the hub", () => {
    const restored = sanitize({
      version: 1,
      quantities: {
        "cam-v4:grey": 3,
        "cam-v4:purple": 2,
        ghost: 1,
        "cam-unlimited": 9,
        "duo-cam-doorbell": "2",
        "sense-motion-sensor": 1,
        "sense-hub": 5,
      },
      activeVariants: { "cam-v4": "grey", "cam-pan-v3": "neon" },
    })
    expect(restored).toEqual({
      quantities: { "cam-v4:grey": 3, "cam-unlimited": 1, "sense-motion-sensor": 1, "sense-hub": 1 },
      activeVariants: { "cam-v4": "grey" },
    })
    expect(sanitize({ version: 1, quantities: { "sense-hub": 1 }, activeVariants: {} })?.quantities).toEqual({})
    expect(sanitize({ version: 0, quantities: {} })).toBeNull()
    expect(sanitize("nope")).toBeNull()
  })
})
