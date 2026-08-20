# Execution Order — IR Kernel Hardening

**Created:** 2026-08-18
**Doctrine:** Blast-radius ordering. Foundation first, boundary second, core third, top-level last.
**Queue head = most recent change in `tasks/state.json`. Student works phases, verifies with terminal evidence.**

---

## Execution Order (by blast radius)

| # | Change | LOC | Why This Order |
|---|--------|-----|----------------|
| 1 | `branded-id-types` | ~250 | Foundation — every other change touches ID types |
| 2 | `parse-serialize-hardening` | ~100 | Boundary safety before internal changes |
| 3 | `immutable-fold-state-machines` | ~220 | Core fold correctness |
| 4 | `b2b-asset-graph-invariants` | ~180 | Top-Level B2B on solid base |

---

## What the new session gets

Each change has:

- **`proposal.md`** — Why / What / Capabilities / Footprint / Non-goals
- **`tasks.md`** — Phased checkboxes with phase dependencies declared
- **`specs/*.spec.md`** — `## ADDED | MODIFIED Requirements` with `#### Scenario:` blocks (the executable contract)

The student session picks up the most recent change as queue head, works the phases, and verifies with terminal evidence. No re-deriving intent — it's all in the spec.

---

## Change manifests

### 1. branded-id-types (~250 LOC) ✅ COMPLETE

**Why:** Every ID in the codebase is `type X = string`. The compiler cannot distinguish `ProjectId` from `GraphId`. One transposed argument and you delete a project when you meant to delete a graph. The IR claims to be a closed algebra — the types should enforce it.

**What:** Branded ID types (`string & { __brand: 'XId' }`), constructor functions with format validation, `KnotVector` with non-decreasing guarantee, remove `App.fork` unknown escape hatch.

**Files:** `ids.ts` (new), `ir.ts`, `asset-graph.ts`, `parse.ts`, `stores/asset-graph.ts`, `stores/org-store.ts`

**Spec:** `openspec/changes/branded-id-types/specs/ids.spec.md`

### 2. parse-serialize-hardening (~100 LOC) ✅ COMPLETE

**Why:** The parser and serializer are the boundary — the only place where external data enters the IR. Right now they're full of blind casts (`okAs<T>(value as T)`), default cases that silently pass through unknown types, and `readLitVal` that assumes all arrays are strings.

**What:** Remove `okAs` blind casts, exhaustive switches (no default cases), type-directed `readLitVal`, `jsonToEvent` that validates and returns `Result<ValoricEvent>`, typed event payloads.

**Files:** `parse.ts`, `serialize.ts`, `events.ts`, `refusal.ts`

**Spec:** `openspec/changes/parse-serialize-hardening/specs/boundary.spec.md`

### 3. immutable-fold-state-machines (~220 LOC) ✅ COMPLETE

**Why:** `state = fold(events)` is the core promise — pure, deterministic, replayable. But `FoldState.cells` is mutable, `applyAction` silently ignores 4 of 7 action types, and `applyEvent` no-ops on `struct`/`mark`. The fold was a lie.

**What:** Immutable `FoldState` (readonly cells/slots), exhaustive action/event handling, status state machine (`draft → review → approved → shipped`), archive guard encoded as state.

**Files:** `fold.ts`, `events.ts`, `stores/status.ts`, `stores/asset-graph.ts`

**Spec:** `openspec/changes/immutable-fold-state-machines/specs/fold-state-machine.spec.md`

### 4. b2b-asset-graph-invariants (~180 LOC) ✅ COMPLETE

**Why:** The asset graph (`Organization → Project → Graph → Output`) is the B2B data core, but it had no invariants. An org could have zero owners. A plan could teleport from `managed` to `free`. Seats could diverge from actual member count.

**What:** Minimum owner invariant, plan state machine (no teleportation), feedback deduplication, seat invariant (`purchasedSeats >= actualMembers`), single org store consolidation.

**Files:** `asset-graph.ts`, `stores/asset-graph.ts`, `stores/org-store.ts` (deleted), `stores/billing.ts`

**Spec:** `openspec/changes/b2b-asset-graph-invariants/specs/asset-graph.spec.md`

---

## Queue discipline

```
status.sh → reads tasks/state.json
          → most recent change = queue head
          → student works phases top-to-bottom
          → each checkbox needs terminal evidence
          → no re-deriving intent (it's all in the spec)
```

**Binary truth:** no box ticks without terminal-verified evidence.
