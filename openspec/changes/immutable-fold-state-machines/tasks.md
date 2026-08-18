# Tasks — Immutable Fold & State Machine Encoding

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Immutable FoldState
- [ ] Make `FoldState.cells` `Readonly<Record<string, Val>>`
- [ ] Make `FoldState.slots` `Readonly<Record<string, string>>`
- [ ] Add `readonly` modifier to all `FoldState` fields
- [ ] Refactor `applyEvent` to return a NEW `FoldState` instead of mutating in place
- [ ] Refactor `applyAction` to return a NEW state (or use structural sharing)
- [ ] Verify: `npx tsc --noEmit` passes

## Phase 2 — Exhaustive Action & Event Handling
- [ ] Implement ALL 7 `ActionData` variants in `applyAction`:
  - `AAppend` — append item to list cell
  - `ADrop` — remove item from list cell
  - `APatch` — update nested value at path
  - `AMove` — reorder items
- [ ] OR remove dead variants from `ActionData` type (preferred if not needed)
- [ ] Remove no-op `case 'struct'` and `case 'mark'` from `applyEvent` — delete the `EventKind` variants if truly unused
- [ ] Verify: `npx tsc --noEmit` passes — no unreachable code

## Phase 3 — Status State Machine
- [ ] Create types for each status state:
  - `DraftStatus { submit(): ReviewStatus }`
  - `ReviewStatus { approve(): ApprovedStatus, reject(): DraftStatus }`
  - `ApprovedStatus { ship(): ShippedStatus }`
  - `ShippedStatus { /* terminal */ }`
- [ ] Refactor `status.ts` store to use state machine methods
- [ ] Add archive guard to `asset-graph.ts` — check `archived` before `createGraph`, `addOutput`, etc.
- [ ] Verify: `npx svelte-check` → 0 errors
- [ ] Verify: `npx vitest run` → all pass

## Verification
- `npx svelte-check` → 0 errors
- `npx tsc --noEmit` → 0 errors
- `npx vitest run` → all pass
- Deliberate misuse: `state.cells['x'] = ...` after fold (should be compile error — readonly)
- Deliberate misuse: call `ship()` on `DraftStatus` (should be compile error — method doesn't exist)
- Deliberate misuse: call `createGraph` on archived project (should be runtime refusal)
