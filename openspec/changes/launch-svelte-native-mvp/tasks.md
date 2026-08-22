# Tasks — Launch Self-Serve Svelte MVP

Dependencies: P1 truth audit → P2 core loop → P3 payment intent → P4 launch.

## Phase 1 — Freeze a truthful public surface

- [ ] Audit every landing, pricing, and billing claim against live behavior; remove or hide unsupported
  seat, hosting, collaboration, approval, and Stripe claims.
- [ ] Change the hero and primary CTA to the Svelte landing-page loop.

**Verify:** manual route audit; `npm run verify`.

## Phase 2 — Prove one creator outcome

- [ ] Verify a new visitor can prompt → inspect canvas/preview → copy or download emitted Svelte/HTML.
- [ ] Add narrow automated coverage for the chosen export path and preserve parser gates.
- [ ] Add responsive preview only if desktop/mobile layouts are a single projection of one IR document.

**Verify:** `npm run verify`; production-build manual smoke test under two minutes.

## Phase 3 — Add an honest money boundary

- [ ] Select and configure an owner-controlled payment/interest destination. Payment implementation needs
  explicit merchant-account and secret-management approval before it is started.
- [ ] State exactly what a payer gets (for example, retained projects or continued revisions); do not
  call it a subscription until renewal and entitlement behavior exist.

**Verify:** owner confirms the destination; no public button simulates a completed purchase.

## Phase 4 — Release and learn in public

- [ ] Publish the launch with a changelog/build log and direct support channel.
- [ ] Record activation, export, and payment-interest events manually or through an approved analytics seam.
- [ ] Interview every early payer/attempt before expanding scope.

**Verify:** public landing → editor → generated page → export → money boundary smoke path works.
