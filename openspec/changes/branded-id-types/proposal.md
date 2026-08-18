# Change: Branded ID Types & Type-Safe Identities

## Why

Every ID in the codebase — `NodeId`, `CellId`, `OrgId`, `ProjectId`, `GraphId`, `OutputId`, `MemberId`, `LibraryId`, `AuditId` — is `type X = string`. The compiler cannot distinguish a `ProjectId` from a `GraphId`. One transposed argument and you delete a project when you meant to delete a graph. This is the highest blast-radius type safety gap in the entire codebase.

The IR claims to be a closed algebra with validated identities, but the types don't enforce identity separation. We're the universal IR for Svelte generation — our types should be a compile-time guarantee, not a comment.

## What Changes

- **Branded ID types** — every ID becomes `string & { __brand: 'XId' }` with a constructor function that validates the format.
- **KnotVector branded type** — `NSurface.knotsU/knotsV` get a `KnotVector` type with a constructor that enforces non-decreasing order.
- **Step.PRow key binding** — add the missing `key` field so the type captures what the comment claims.
- **App.fork removal** — eliminate the `unknown` escape hatch that breaks the closed algebra.

## Capabilities

- Compile-time prevention of ID confusion (can't pass `ProjectId` where `GraphId` is expected)
- Runtime validation of ID format at construction boundaries
- NURBS knot vectors that are guaranteed non-decreasing
- A truly closed IR algebra — no `unknown` fields

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `src/lib/core/ids.ts` | 0 LOC | ~200 LOC (new file — branded types + constructors) |
| `src/lib/core/ir.ts` | ~310 LOC | ~340 LOC (branded NodeId/CellId + KnotVector + PRow fix) |
| `src/lib/core/asset-graph.ts` | ~130 LOC | ~180 LOC (8 branded ID types + constructors) |
| `src/lib/core/parse.ts` | ~530 LOC | ~560 LOC (validation in constructors) |
| `src/lib/stores/asset-graph.ts` | ~350 LOC | ~380 LOC (use constructors) |
| `src/lib/stores/org-store.ts` | ~140 LOC | ~150 LOC (use branded types) |
| **Total delta** | — | **~250 LOC** |

## Non-goals

- Runtime UUID generation changes (still using `uid()`)
- Database-level ID constraints (TypeScript-only for now)
- Migration of existing localStorage data (new format going forward)
