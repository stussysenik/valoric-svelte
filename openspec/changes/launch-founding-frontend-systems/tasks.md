# Tasks — Launch Founding Frontend Systems Offer

Phase dependencies: P1 (truth audit) → P2 (message) → P3 (conversion path) → P4 (proof and launch).
Binary truth: do not tick a box without the stated evidence.

## Phase 1 — Audit the claims before launch

- [ ] Inventory every public claim in `LandingPage.svelte`, `PricingPage.svelte`, and `BillingPage.svelte`.
  Mark it **live**, **demo-only**, **planned**, or **unsupported**.
- [ ] Confirm the active `build-canvas-editor` work passes `npm run verify` and manually test its
  stated demo path before presenting it publicly.
- [ ] Record all unsupported launch claims: checkout, subscriptions, account/auth, deployed hosting,
  custom domains, real-time multiplayer, and completed approval flow.

**Verify:** `npm run verify`; written claim inventory has no unclassified public promise.

## Phase 2 — Ship the truthful positioning slice

- [ ] Rewrite the landing hero and primary CTA around the locked offer: paid frontend-system sprint,
  customer-owned responsive Svelte/HTML output, model-accelerated expert delivery.
- [ ] Replace generic “AI builder,” “seat,” and “upgrade” language on public routes with language
  consistent with the launch vision.
- [ ] Keep the visual editor link as secondary proof, clearly labelled as a demo/proof surface.

**Acceptance:** a reader can identify the customer, outcome, proof scope, and next action without
opening another page.

**Verify:** manual desktop + mobile review; `npm run verify`.

## Phase 3 — Make one honest conversion path

- [ ] Add one application/contact CTA with a configured destination approved by the owner (email,
  calendar, or form). Do not invent a destination or collect personal data in the browser.
- [ ] Add a short qualification prompt covering: current stack, what must become responsive, timeframe,
  and whether a paid fixed-scope sprint is acceptable.
- [ ] Replace or hide public pricing/billing paths that imply checkout; preserve internal/demo routes
  only if they are not linked from the launch funnel.

**Acceptance:** the CTA reaches a real owner-controlled channel and the visitor knows it begins a paid
engagement conversation rather than a subscription checkout.

**Verify:** click-through test in a production build; owner confirms receipt path.

## Phase 4 — Proof, release, and learning loop

- [ ] Create `docs/launch-brief.md` containing the offer, qualification script, discovery questions,
  disqualifiers, and a five-conversation evidence table.
- [ ] Serve the production build and complete the launch smoke path: public landing → demo/editor →
  application CTA.
- [ ] Ship the prepared launch and record each qualified conversation before expanding product scope.

**Verify:** `npm run verify`; production smoke path; five-row evidence table ready before outreach.

## Explicit follow-up decision

After five qualified conversations, select exactly one next product bet based on repeated paid demand:

- responsive-system authoring for new Valoric projects;
- existing Svelte-codebase integration; or
- review/publishing workflow.

Do not begin subscription, marketplace, multi-language, hosting, or CRDT work merely because it is
on an old roadmap.
