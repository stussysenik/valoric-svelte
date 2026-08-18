# Tasks — Parse & Serialize Hardening

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Remove Blind Casts
- [ ] Audit all `okAs<T>()` calls in `parse.ts` — identify which are genuine widenings vs. trust-me casts
- [ ] Replace trust-me casts with explicit construction:
  - `okAs<Source>({ t: 'SCell', id: s.value })` → `ok({ t: 'SCell' as const, id: s.value })`
  - Use `as const` on the discriminant `t` so TS narrows correctly
- [ ] Remove `okAs` function entirely if no genuine widenings remain
- [ ] Verify: `npx tsc --noEmit` passes

## Phase 2 — Exhaustive Switches
- [ ] Remove `default: return ex` from `exprToJson` — let TS enforce exhaustiveness
- [ ] Remove `default: return act` from `actionToJson`
- [ ] Remove `default: return arg` from `evalFn` — implement or remove dead variants
- [ ] Remove `default: return { t: 'VInt', i: 0 }` from `evalBin` — use exhaustive enum
- [ ] Verify: adding a new variant to any union causes a compile error in switch sites

## Phase 3 — Fix readLitVal & Event Validation
- [ ] Refactor `readLitVal` to accept expected `Ty` parameter — remove `TStr` assumption
- [ ] Update `jsonToEvent` to validate all fields:
  - `i` must be a number
  - `w` must be in `['human', 'golem', 'import']`
  - `k` must be in `['key', 'pointer', 'struct', 'mark', 'accept', 'reject']`
- [ ] Change `jsonToEvent` return type to `Result<ValoricEvent>`
- [ ] Make `ValoricEvent` a discriminated union with typed payloads per kind
- [ ] Verify: `npx svelte-check` → 0 errors
- [ ] Verify: `npx vitest run` → all pass

## Verification
- `npx svelte-check` → 0 errors
- `npx tsc --noEmit` → 0 errors
- `npx vitest run` → all pass
- Deliberate: add `case 'NEW_KIND'` to `EventKind` — confirm compile error in `applyEvent`
- Deliberate: pass malformed JSON to `jsonToEvent` — confirm refusal (not garbage)
- Deliberate: pass `[1, 2, 3]` to `readLitVal` — confirm items typed as numbers, not strings
