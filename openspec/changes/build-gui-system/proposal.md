# Change: Build GUI System

## Why

The GUI surface is what a customer sees and pays for. `define-build-focus` names these the five units justifying the Business tier; `define-business-model` adds two constraints: **one workflow** (graph → generate → approve → host) and **charge from day one**. The gap between those decisions and the code is the work.

**What exists:** routing + shell (`router.ts`, `AppShell.svelte`) are real. All 6 pages are built, not placeholders — Dashboard wired to `assetGraph`+`orgStore`; Editor has status bar + panels; Billing has plan grid + seat calc; Settings has org/member/invite. Stores exist: `org-store`, `asset-graph` (canonical `Organization→Project→Graph→Output` core + `auditLog`), `billing` (`PLANS`), `status` (`draft→review→approved→shipped`), `log`, plus project/view/theme/ui. Branded IDs done; only 5 canvas-layer components carry `<style>` blocks (`build-canvas-editor`'s domain).

**The gap:** (1) **Stripe not wired** — `BillingPage` upgrade is `orgStore.updateSettings({plan})`, a local mutation; invoices hardcoded (biggest gap vs "charge from day one"). (2) **Two org stores, one truth** — `org-store.ts` and `asset-graph.ts` model one tenant with two types + two storage keys (`b2b-asset-graph-invariants` P3 proposes consolidating, not done). (3) **No audit-log surface** — `asset-graph` keeps `auditLog` + `auditForOrg` but nothing renders it. (4) **Approval UI is a stub** — `EditorPage` drives the global `status` store, ignoring the per-output workflow (`Output.status`, `changeOutputStatus`) the asset graph already has. (5) **Design system hand-rolled** — `uno.config.ts` (621 LOC) uses `presetMini()` + hand-written rules instead of `presetTachyons()`; `app.css` re-declares tokens + responsive utilities the preset would generate.

## What Changes

Wire Stripe (Checkout Session + portal + webhook replace the local mutation + hardcoded invoices). Consolidate `org-store.ts` into `asset-graph.ts` so the GUI reads one tenant type (completes `b2b-asset-graph-invariants` P3). Add an audit-log page rendering `auditForOrg` as a filterable, exportable org-level trail. Drive `EditorPage` from per-output `Output.status` via `changeOutputStatus`, not the global store. Migrate `uno.config.ts` to `presetTachyons()` (or justify the hand-rolled rules), drop `app.css` hand-written utilities, add route transitions. Every page checked against graph → generate → approve → host; cut chrome that doesn't.

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `BillingPage.svelte` | ~145 | ~180 |
| `billing.ts` | ~115 | ~140 |
| `org-store.ts` | ~162 | 0 |
| `asset-graph.ts` | ~397 | ~430 |
| `AuditLogPage.svelte` | 0 | ~120 |
| `EditorPage.svelte` | ~138 | ~160 |
| `router.ts` | ~66 | ~80 |
| `uno.config.ts` | ~621 | ~660 |
| `app.css` | ~190 | ~60 |
| `status.ts` | ~78 | ~30 |
| **Total delta** | — | **~550 LOC, +1 page** |

## Non-goals

Canvas editor / node graph — `build-canvas-editor`. AI generator — `build-generation-seam`. Multiplayer sync — `build-collaboration`. IR microkernel / emit — `define-microkernel`. Kernel/geometry side quest — explicitly deferred. Marketing copy-pass — not this change.

## Supersedes / aligns

- `specs/03-gui-tachyons.md` → **superseded**; its unchecked items land here.
- `branded-id-types` → consumes the branded ids it produced.
- `b2b-asset-graph-invariants` → org-store consolidation completes its P3.
- `define-build-focus` → builds the units it assigned here.
- `define-business-model` → "one workflow" + "charge from day one" applied.
