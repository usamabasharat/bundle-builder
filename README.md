# Bundle Builder

A multi-step security-system bundle builder with a live review panel. Built with React 19, TypeScript, Tailwind CSS v4 and shadcn/ui (Base UI primitives).

## Run it

Requires Node 20.19+ (developed on Node 24).

```bash
npm install
npm run dev        # http://localhost:5173
```

Other scripts:

| Script                 | What it does                               |
| ---------------------- | ------------------------------------------ |
| `npm run build`        | Type-check and build to `dist/`            |
| `npm run preview`      | Serve the production build                 |
| `npm test`             | Run the unit tests (Vitest)                |
| `npm run lint`         | ESLint (type-checked rules)                |
| `npm run format`       | Prettier, including Tailwind class sorting |
| `npm run format:check` | Prettier in check mode                     |

## What's here

- **Four-step accordion.** Step 1 is open on load. Each header shows "Step X of 4", an icon, the title, an "N selected" count (distinct products in that step), and a chevron. "Next: …" opens the following step and moves focus to it. The steps hang off a vertical wire whose nodes light up once a step has something in the system.
- **Product cards.** Optional discount badge, image, title, description, Learn more link, color chips, quantity stepper, and compare-at plus active price. A card shows its selected state when the product is in the system in any color.
- **Variants.** Each color has its own quantity. The card's stepper edits whichever color is active. Switching colors never touches the counts of other colors, and every color above zero appears as its own line in the review panel. Chips show a small count for colors already in the system.
- **Review panel.** Lines grouped under Cameras, Sensors, Accessories and Plan, each with a thumbnail, a stepper kept in sync with the cards, and pricing. Below the lines: shipping, the satisfaction guarantee, total with the pre-discount price struck through, financing, savings, Checkout (opens a confirmation dialog) and "Save my system for later". On desktop it is sticky, and the total and Checkout stay pinned while the lines scroll. Below 1024px it sits under the steps, and a bottom bar keeps the total in reach until the panel scrolls into view.
- **Persistence.** "Save my system for later" writes the configuration (quantities and the active color per product) to `localStorage`. On load, a saved system is restored. If none exists, the seed from the catalog is used.

## Structure

```
src/
  data/catalog.json              # the JSON source: steps, products, variants, seed state
  features/bundle/
    types.ts                     # catalog and selection types
    catalog.ts                   # typed catalog, lookups, line keys, quantity rules
    bundle-reducer.ts            # state transitions (setQuantity, selectVariant)
    pricing.ts                   # review lines, totals, "N selected" (money in cents)
    persistence.ts               # save/load + validation of stored data
    bundle-context.ts            # contexts + useSelection / useBundleDispatch
    bundle-provider.tsx          # provider (seeded from a saved system or the catalog)
    bundle.test.ts               # unit tests for the rules above
    components/                  # builder, product card, chips, review panel, dialogs
  components/
    price.tsx, quantity-stepper.tsx   # shared, used by both cards and review lines
    ui/                          # shadcn components (owned copies)
  lib/                           # cn, money formatting
```

State is one reducer behind two contexts: selection and dispatch, so components that only dispatch don't re-render. Everything derived (review lines, totals, counts) is computed from the selection rather than stored, so the card steppers, review steppers and totals cannot drift apart.

## Decisions and tradeoffs

- **The Figma was a reference, not a spec.** The visual design is my own. The layout, content and element states follow the brief.
- **Pricing differs from the mock on purpose.** In the Figma, the Pan v3 card says $34.98 each, but the review line shows 2 for $47.98. The mock's total of $187.89 only adds up using the review-line figure. I kept the card's unit prices, which also match the "Save 12%" badge, and compute every line as unit price × quantity. The seeded total is therefore $209.87, not $187.89. Savings still come to $50.92.
- **Financing** is shown as the total over 12 months. The mock's "$19.19/mo" doesn't correspond to any obvious term.
- **The plan** is part of "Total today" as its first month, as in the mock, and is limited to one.
- **The Sense Hub** is added automatically, free, while any motion sensor is in the system, and removed with the last one. It can't be changed by hand, so its steppers are disabled. A stored save can't override this, because the hub is re-derived on load.
- **Stored data is untrusted.** Saved systems are versioned and validated against the current catalog. Unknown products or colors are dropped, quantities are clamped, and a corrupt or unavailable `localStorage` falls back to the seed. Saving reports an error if storage is blocked, for example in private browsing.
- **Color chips** use a swatch dot rather than per-color product thumbnails. The design only had images for some colors. When a color has its own image (Floodlight and Battery Cam in black), the card image switches with it.
- **Light theme only.** The product photography is cut out for light surfaces, and the black cameras and doorbell disappear on dark backgrounds.
- **TypeScript is pinned to 6.0** because `typescript-eslint` does not support the TypeScript 7 native compiler yet.
- **No backend.** The bonus API is not implemented. The catalog is a local JSON import, and `catalog.ts` is the only module that reads it, so moving to a fetched source touches one file.
- **Learn more** links go to a product search on wyze.com, since the brief has no product URLs.
- **Not done:** checkout is a confirmation dialog only, and there are no end-to-end tests. Interaction flows were verified manually in a browser, and the unit tests cover the variant, quantity, pricing and persistence rules.

Product images and the guarantee seal were taken from the provided Figma file.
