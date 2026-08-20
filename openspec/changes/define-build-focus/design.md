# Design: Define Build Focus

## The problem restated

The repo currently answers "what are we building?" from three documents that don't agree on scope, and it
answers "what are we NOT building?" from three tables that don't agree on wording. The asset graph — the
data core everything is built on — is drawn twice. The result is that a change that reprioritizes (say,
"canvas before org") has to be reconciled across the build-focus spec, the bets spec, and CLAUDE.md, and
nobody trusts any single one. The fix: this document is *the* build-focus decision; the others are pointers.

## The core decision — now-vs-deferred is one table, edited here

Priorities change. When they do, the now-vs-deferred decision is edited in exactly one place — this
proposal — and every other document (`specs/02`, `CLAUDE.md`) points here. The deferred table is not a
judgement about the deferred code (it's often good code); it's a statement about sequencing: *not now*.
Anything can move from deferred to now by editing this table and the sequencing below, with one edit.

## Why these five-six shipping units, in this order

The units are ordered by dependency and by the business model they serve:

1. **Org + project management** — the multi-tenant foundation. Nothing else exists without an org and a
   project to hold the graph. Serves "audience-first / charge from day one."
2. **Node-graph editor (canvas)** — the core interaction. This is the surface the designer works on; without
   it there's nothing to generate or approve. Serves "IR as moat."
3. **AI generator seam** — the differentiation vs Figma. A canvas you edit by hand is a Figma clone; a canvas
   you *prompt* is the product. Serves "IR as moat" + the funding narrative.
4. **Approval workflow** — the Business-tier justification. Without it, there's no reason to pay $79/seat.
   Serves "B2B managed hosting."
5. **Live preview** — the "wow" factor. The moment a prompt becomes a page. Serves the demo→sell moment.
6. **Stripe + audit log** — charging from day one and the enterprise requirement. Serves "charge from day
   one" + "support = product."

Each unit maps to a build change (`build-canvas-editor`, `build-generation-seam`, `build-gui-system`,
`build-collaboration`). The build-focus decision says *what* and *in what order*; the build changes say *how*.

## The asset graph — decision vs engineering

This change owns the *decision* that the asset graph is the data core. The *engineering* of that graph —
storage shape (Postgres JSONB + object storage), multi-tenancy strategy (`org_id` vs schema-per-org),
provenance, embeddings — lives in `references/patterns/asset-graph.md`. This split keeps the build-focus
doc stable (the graph's shape doesn't change often) while the engineering doc can evolve with the storage
implementation. When they disagree, the engineering doc is correct on *mechanism*; this doc is correct on
*what the core is*.

## The loss function — making done measurable

`L = (tokens × attempts) / units_landed_green`

A unit is "landed green" only when shipped and verified — not when it compiles, not when it demos. This
prevents the common failure mode where everything "works" in isolation but nothing is shipped end-to-end.
The loss function is the execution metric behind "binary truth: no box ticks without verified evidence."

## The delegation to build changes

This change does not implement. It sequences:

| Build change | What it builds |
|--------------|----------------|
| `build-canvas-editor` | Node-graph editor (canvas) + live preview |
| `build-collaboration` | Event log + Yjs/CRDT (local-first, convergence) |
| `build-generation-seam` | AI generator (prompt→IR, recipes, meta-components) |
| `build-gui-system` | Tachyons design system + routing + org/project/approval/billing/audit pages |

Each build change references this document for *what* and *why*; it owns the *how* (proposal → design →
tasks → capability specs).

## Risks / trade-offs

- **Risk:** the now-vs-deferred table goes stale as side quests accumulate. *Mitigation:* the deferred list
  is short and each item names *why* it's deferred; adding an item is a one-line edit here, and the copies
  elsewhere are replaced with a pointer.
- **Risk:** the loss function is gamed (units claimed green before they're truly shipped). *Mitigation:*
  "landed green" requires `npm run verify` green + the feature operating end-to-end, per the binary-truth
  rule in `openspec/AGENTS.md`.
- **Risk:** sequencing the units this way delays the "wow" (live preview is unit 5). *Mitigation:* live
  preview is partly delivered by the canvas change (the canvas is itself a live emit of the IR); the
  dedicated preview pane ships with the canvas, not at the end.
