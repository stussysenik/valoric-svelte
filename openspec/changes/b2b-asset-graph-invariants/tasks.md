# Tasks — B2B Asset Graph Invariants

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Minimum Owner Invariant
- [ ] Add runtime check in `removeMember` — refuse if removing the last owner
- [ ] Add runtime check in `changeRole` — refuse if demoting the last owner
- [ ] Add `hasOwner(org: Organization): boolean` helper
- [ ] Verify: attempting to remove last owner is a no-op or explicit error
- [ ] Verify: `npx tsc --noEmit` passes

## Phase 2 — Plan State Machine
- [ ] Add `canUpgrade(from: Plan, to: Plan): boolean` with rules:
  - `free → pro`, `free → business` allowed
  - `pro → business` allowed
  - `business → pro` allowed (downgrade)
  - `managed` requires manual intervention (contact sales)
- [ ] Add `upgradePlan(orgId, targetPlan)` that checks `canUpgrade` before applying
- [ ] Remove direct `set plan` mutations — go through `upgradePlan`
- [ ] Verify: invalid transitions are refused

## Phase 3 — Feedback & Seat Invariants
- [ ] Add duplicate check in `addFeedback` — refuse if author already left feedback
- [ ] Consolidate `org-store.ts` into `asset-graph.ts` — single `Organization` type
- [ ] Derive `seats` from `members.length` in billing (or enforce `purchasedSeats >= members.length`)
- [ ] Update all consumers of `org-store.ts` to use `asset-graph.ts`
- [ ] Delete `org-store.ts` and its localStorage key migration
- [ ] Verify: `npx svelte-check` → 0 errors
- [ ] Verify: `npx vitest run` → all pass

## Verification
- `npx svelte-check` → 0 errors
- `npx tsc --noEmit` → 0 errors
- `npx vitest run` → all pass
- Manual: create org → remove only owner → refused
- Manual: create output → add feedback from same member twice → refused on second
- Manual: upgrade plan `free → managed` → refused (must go through pro/business)
- Confirm: no imports from `org-store.ts` remain anywhere
