# Design: Build GUI System

## The problem restate

The B2B GUI is largely scaffolded — six pages, a responsive shell, and a full set of stores exist — but the parts that justify the Business tier are either fake or missing. Billing is a local mutation with no Stripe. The approval bar drives a global demo flag instead of real per-output status. The enterprise audit log has no page at all. And the same org is modeled twice, in two stores with two storage keys, so the GUI has no single tenant truth. The design has to decide how much of this to build for real now, how much to cut, and how to keep the whole surface pointed at one workflow.

## The core decision — serve one workflow, make the paid tier real

The GUI exists to carry one loop: **graph → generate → approve → host**. Every page, every component, every store either serves that loop or is removed. Under that constraint, the Business-tier promises that are currently fake — billing, approval, audit — become real; everything else is deferred or cut. This is the "niche down" and "charge from day one" principles from `define-build-model`, applied as a design filter: if a feature doesn't help a small product team get a page from graph to hosted-under-their-domain, it doesn't ship in this change.

## Trade-off 1: how much is real vs. shell

The honest split: routing, shell, and all six pages are real and responsive; the data core (`asset-graph.ts`) is real; what's shelled is the *money*, the *approval*, and the *audit* — exactly the three things a paying team notices.

- **Path A — build all three for real now.** Stripe Checkout Session + customer portal + webhook entitlement; per-output approval via `changeOutputOrgStatus`; a dedicated audit-log page. This is the right scope for "charge from day one" but it's the largest path (~550 LOC) and introduces a runtime dependency (Stripe) that needs secrets, a webhook endpoint, and a test-mode harness before any page can charge.
- **Path B — real money, stub the rest.** Wire Stripe (the thing that actually moves money) but leave approval on the global store and the audit log as a read-only view of `auditForOrg` with no export/filter. Smaller, defers two surfaces.
- **Path C — keep everything local.** No Stripe; flip plans locally. Fastest, but it contradicts the core business decision ("charge from day one") and ships a billing page that lies about what it does.

**Decision: Path A.** The whole point of the Business tier is that a team pays, approves, and audits. Shipping Path B or C means the first paying customer hits a facade. The Stripe runtime dependency is real but bounded: Checkout Session is redirect-based (no PCI surface on our server), the portal is Stripe-hosted, and entitlement sync is a single webhook handler. Test-mode keys keep it verifiable locally.

## Trade-off 2: one org store or two

`org-store.ts` and `asset-graph.ts` both own the tenant. `org-store` is what the settings page and shell read; `asset-graph` is the canonical data core that everything else (projects, outputs, audit) hangs off. Two sources of truth will diverge the moment a member is added in one and not the other.

- **Path A — consolidate into `asset-graph.ts`.** One `Organization` type, one storage key (`valoric-asset-graph`), one mutation surface. `org-store.ts` is deleted; its consumers (shell, settings, billing) read `currentOrg` from the asset graph. This is what `b2b-asset-graph-invariants` P3 already proposes, so this change completes work that's spec'd but not landed.
- **Path B — keep both, add a sync layer.** Subscribe one to the other and reconcile. Adds a moving part to keep two truths in sync — the kind of indirection that hides divergence bugs instead of removing them.
- **Path C — consolidate into `org-store.ts`.** Wrong center of gravity: the asset graph is where projects, outputs, and audit live, so org belongs there, not the other way around.

**Decision: Path A.** One tenant, one type, one key. The migration is mechanical (move fields, rewire ~6 consumers, delete the store) and it removes a class of bug rather than adding one.

## Trade-off 3: design system — preset or hand-rolled rules

`uno.config.ts` (621 LOC) currently re-implements Tachyons as a hand-written `rules` array on top of `presetMini()`, and `app.css` hand-writes the responsive utilities and tokens on top of that. The `03-gui-tachyons.md` spec wants `presetTachyons()`. But the app already depends on dozens of these hand-rolled classes (`shadow-1..3`, `bg-ink-100`, `hover-translate-y--1`, `br999`, `f7`, `measure`, etc.).

- **Path A — switch to `presetTachyons()`.** Single source of truth, spec-compliant, drops ~200 lines of hand-written rules. Risk: preset class names/values may differ from the hand-rolled ones (shadow radii, spacing scale), so every page needs a visual diff and some classes may not exist in the preset (custom `ink`/`paper` palette, `bg-ink-100`).
- **Path B — keep the hand-rolled rules, document why.** The rules already work and the whole app compiles against them; migrating risks visual regressions for no functional gain. Document the deviation from `03-gui-tachyons.md` as a deliberate choice.
- **Path C — hybrid.** Adopt `presetTachyons()` for the standard utilities but keep a small custom-rules layer for the brand palette (`ink`/`paper`) and shadows that the preset doesn't provide.

**Decision: Path C.** The brand palette (`ink`/`paper`) and the shadow scale are not in the standard Tachyons preset, so a pure swap breaks the design. Keep `presetTachyons()` as the base, drop the ~200 lines of rules that duplicate what the preset already generates (spacing, flex, typography, border-radius, colors that match), and retain a thin custom layer for palette + shadows. `app.css` keeps the CSS custom properties (tokens) and the reset, but loses its hand-written `@media` responsive utilities — the preset generates those. This closes the `03-gui-tachyons.md` items while not regressing the visual surface.

## Trade-off 4: approval workflow — global store vs. per-output

`EditorPage` currently drives a single global `DocumentStatus` (`status.ts`). The asset graph already models per-output status (`Output.status`: `draft→review→approved→shipped`, `OutputAction`, `transitionOutputStatus`, `changeOutputStatus`). A real team approves *one output*, not the whole app.

- **Path A — per-output via the asset graph.** `EditorPage` reads/writes `Output.status` for the active output via `changeOutputStatus`. The global `status.ts` demo store is removed. The state machine already exists; the UI just uses it.
- **Path B — keep the global store, call it "active output status."** Minimal change, but it's a single shared flag — open two outputs and the status bar is wrong. It's the same demo stub with a new name.

**Decision: Path A.** The state machine is already in the asset graph and is the thing `define-build-focus` lists as a shipping unit. The global store is dead code once the UI points at per-output status.

## Risks / trade-offs

- **Risk:** Stripe introduces a runtime secret + webhook requirement the local-first app didn't have. *Mitigation:* Checkout Session is redirect-based (no card data touches our stack); the portal is Stripe-hosted; entitlement sync is one webhook handler keyed on `checkout.session.completed` and `customer.subscription.updated`. Test-mode keys keep `npm run verify` green without a live endpoint.
- **Risk:** `presetTachyons()` visual regression across 6 pages. *Mitigation:* migrate config first, run the app, diff every page against the current screenshots before touching any component; only then delete the redundant rules.
- **Risk:** org-store consolidation breaks the shell/settings/billing consumers. *Mitigation:* `currentOrg` derived store already exists in `asset-graph.ts`; most consumers just swap `orgStore` → `currentOrg`. Covered by `npx svelte-check` + the existing asset-graph test suite.
- **Risk:** scope creep into the canvas editor. *Mitigation:* canvas-layer components (`Canvas`, `NodeGraphCanvas`, etc.) and their `<style>` blocks are explicitly `build-canvas-editor`'s domain — out of scope, touched only if a page-level refactor demands it.
