# Change: Launch Founding Frontend Systems Offer

## Why

Valoric currently markets a broad B2B visual-code platform with seat plans that are not yet backed by
checkout, account infrastructure, publishing, or collaboration transport. Meanwhile, prompt-to-page
generation is becoming expected product capability, not a durable reason to subscribe. Launching that
as a finished SaaS tomorrow would over-promise and blur the value.

The durable opportunity is the **frontend system** that remains useful as models improve: responsive
structure, component vocabulary, brand constraints, code ownership, review history, and deployment
decisions. The fastest honest route to market is a limited, paid design-partner engagement in which
Valoric's Svelte/IR editor is the working surface and the team supplies expertise where automation is
not yet reliable.

## What Changes

- Position Valoric publicly as a **frontend-systems studio powered by a visual code engine**, not an
  undifferentiated AI website generator or a finished enterprise platform.
- Replace the launch call to action with a founding-partner application/conversation. The offer is a
  paid, scoped frontend-system sprint; no self-serve subscription or feature availability is implied.
- State one job clearly: turn a product idea or an existing Svelte frontend into a responsive,
  maintainable marketing surface that the customer owns and can safely evolve with future models.
- Make the current product a truthful proof point: prompt-to-IR, visual editing, Svelte/HTML output,
  and local-first ownership. Do not claim working hosting, real-time multiplayer, Stripe billing, or
  completed approval infrastructure.
- Capture a small number of launch conversations and use them to choose the first software product
  after the launch: responsive-system authoring, existing-codebase integration, or review/publishing.

## Capabilities

- A visitor understands the offer, ideal customer, outcome, limits, and next action in one screen.
- A qualified founder can request a paid engagement without mistaking the demo for a production SaaS.
- Every launch conversation produces comparable evidence about the buyer's frontend system, current
  workflow, urgency, budget, and desired long-lived capability.

## Footprint Estimate

| File | Current | Target | Notes |
|---|---:|---:|---|
| `LandingPage.svelte` | ~220 LOC | ~240 LOC | Truthful launch copy and one application CTA |
| `PricingPage.svelte` | ~130 LOC | ~90 LOC | Remove unsupported SaaS tier claims for launch |
| `launch-brief.md` | 0 | ~120 LOC | Sales script and interview capture template |
| OpenSpec change | 0 | ~300 LOC | Decision, contract, executable tasks |
| **Total** | — | **~530 LOC changed/new** | No backend, auth, payment, or hosting implementation |

## Non-goals

- Building a multi-language consultancy marketplace or claiming expertise in languages Valoric does
  not yet support. The launch proof is Svelte/HTML only.
- Self-serve subscriptions, payment processing, accounts, metering, hosting, custom domains, or
  real-time collaboration.
- Promising that a model alone produces brand strategy, conversion results, or production application
  behavior.
- Replacing the active `build-canvas-editor` work; that remains the product proof surface.

## Supersedes / aligns

- Refines the go-to-market interpretation of `specs/02-product-bets.md` and
  `specs/03-b2b-business-model.md` for the 2026-08-23 launch; it does not change the IR or
  local-first architecture.
- Aligns with `build-generation-seam` (generation is an accelerator) and `build-canvas-editor`
  (visual inspection/editing is the proof surface).
- Defers any recurring pricing model until paid design-partner evidence establishes a recurring job.
