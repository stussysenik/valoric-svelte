# Change: Define Build Focus

## Why

The now-vs-deferred decision is the repo's most duplicated — defined in `specs/04`, re-listed in
`specs/02`, and again in `CLAUDE.md` (deferred tables nearly identical). The asset graph is drawn in both
the business spec and the asset-graph pattern. This change makes **this proposal the single authoritative
build-focus statement**: deferred items, asset graph, shipping units, loss function. The rest point here.

## What Changes

- **Adopts the deferred-item table** as canonical. Copies in `specs/02` and `CLAUDE.md` point here.
- **Adopts the asset graph** (`Organization → Project → Graph → Output`) as canonical data core. The
  copy in `specs/03` points here; engineering shape lives in `references/patterns/asset-graph.md`.
- **Adopts the shipping units** as the definition of done for the B2B surface.
- **Adopts the loss function** as the execution metric.

## What We're NOT Building (Deferred)

| Item | Status | Why deferred |
|------|--------|-------------|
| Geometry/NURBS kernel productization | Code exists, not the product | Prior agent's side quest; not the B2B wedge |
| Three.js viewport productization | Code exists, not the product | Not the B2B wedge |
| Blender MCP integration | Code exists, not the product | Not the B2B wedge |
| C++ rewrite | Code exists, not the product | Explicitly NOT building |
| Slint GUI | Files created, not buildable | Explicitly NOT building |
| WASM build | Documented, not built | Deferred |

Not bad code — just not now. Revisitable when the B2B surface is live and a customer asks.

## What We Build Now

The product is a web app: **org admin** creates an org → **project manager** opens the editor →
**designer** builds a page (or prompts the AI) → **reviewer** approves (draft→review→approved→shipped) →
**admin** hosts it under their own domain.

### Shipping Units

| Unit | Why now | Built in |
|------|---------|----------|
| Org management (create, invite, seats) | B2B foundation | `build-gui-system` |
| Project management (create, list, archive) | Asset graph foundation | `build-gui-system` |
| Node-graph editor (the canvas) | Core interaction | `build-canvas-editor` |
| AI generator seam (prompt → IR diff) | Differentiation vs Figma | `build-generation-seam` |
| Approval workflow (status chain) | Business tier justification | `build-gui-system` |
| Live preview (IR → rendered page) | The "wow" factor | `build-canvas-editor` |
| Stripe integration (seats, billing) | Charge from day one | `build-gui-system` |
| Audit log (who did what) | Enterprise requirement | `build-gui-system` |

### The Asset Graph (Data Core)

```
Organization (tenant)
  ├─ Project[]
  │    ├─ Graph (IR document)
  │    │    └─ Node[] (typed — see define-microkernel)
  │    └─ Output[] (emitted assets)
  │         ├─ status: draft | review | approved | shipped
  │         └─ feedback[]
  ├─ Library[] (cross-project collections)
  ├─ Member[] (seats: owner | admin | editor | viewer)
  └─ Domain / hosting config
```

Engineering shape (storage, multi-tenancy, provenance) lives in `references/patterns/asset-graph.md`;
the *decision* that this is the data core lives here.

## The Loss Function

`L = (tokens × attempts) / units_landed_green`

A unit is landed green only when shipped and verified, not when it compiles — "done" is measurable, not
vibes.

## Capabilities

- A canonical now-vs-deferred table (one place to edit when priorities change)
- The asset graph as the agreed data core
- A measurable definition of done (the loss function)
- Sequencing: build-focus (here) serves the bets (`define-product-bets`) and business model
  (`define-business-model`)

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| This change | 0 | ~1 proposal + 1 design | Decision doc — no code |
| **Total delta** | — | **0 LOC** | Decision record only |

## Non-goals

- Implementing the units (each is its own build change: `build-canvas-editor`, `build-generation-seam`,
  `build-gui-system`).
- Redefining the kernel (`define-microkernel`) or bets (`define-product-bets`) — served, not redefined.

## Supersedes / aligns

- `specs/04`, deferred list in `CLAUDE.md`, asset graph in `specs/03` → point here.
