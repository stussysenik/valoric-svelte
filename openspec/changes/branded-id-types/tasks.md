# Tasks — Branded ID Types & Type-Safe Identities

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Core ID Brands
- [x] Create `src/lib/core/ids.ts` — branded type helpers:
  - `type Brand<B> = string & { __brand: B }`
  - `type NodeId = Brand<'NodeId'>`
  - `type CellId = Brand<'CellId'>`
  - Constructor functions: `NodeId(id: string): NodeId` with `ID_RE` validation
  - Re-export from `ir.ts` for backward compatibility
- [x] Create `KnotVector` branded type with non-decreasing validation
- [x] Update `Step.PRow` to include `key: string` field
- [x] Remove `App.fork?: unknown` — delete the escape hatch
- [x] Verify: `npx tsc --noEmit` passes (src/ clean)

## Phase 2 — Asset Graph ID Brands
- [x] Update `asset-graph.ts` with branded types:
  - `OrgId`, `ProjectId`, `GraphId`, `OutputId`, `MemberId`, `LibraryId`, `AuditId`
  - Import from `ids.ts`
- [x] Update `stores/asset-graph.ts` to use constructors in `createOrg`, `createProject`, `inviteMember`, etc.
- [x] Update `stores/org-store.ts` to use branded `OrgId`, `MemberId`
- [x] Verify: `npx tsc --noEmit` passes

## Phase 3 — Parser & Runtime Validation
- [x] Update `parse.ts` — use `CellId()`, `NodeId()`, `KnotVector()` constructors at construction sites
- [x] Update `serialize.ts` — remove `app.fork` reference
- [x] Verify: `npx svelte-check` → 0 errors
- [x] Verify: `npx vitest run` → all 174 pass
- [x] Verified: compile error when passing `CellId` where `NodeId` is expected
- [x] Verified: runtime refusal when constructing `KnotVector([3, 1, 2])`

## Verification
- `npx svelte-check` → 0 errors ✅
- `npx tsc --noEmit` → src/ clean (pre-existing test errors unchanged) ✅
- `npx vitest run` → 174/174 pass ✅
- `npx vite build` → builds successfully ✅
- Compile-time: `CellId` not assignable to `NodeId` ✅
- Runtime: `KnotVector([3, 1, 2])` throws ✅
