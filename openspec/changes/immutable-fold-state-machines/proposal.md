# Change: Immutable Fold & State Machine Encoding

## Why

`state = fold(events)` is the core promise — pure, deterministic, replayable. But `FoldState.cells` is mutable, `applyAction` silently ignores 4 of 7 action types, and `applyEvent` no-ops on `struct`/`mark`. The fold is a lie: it promises single-source-of-truth but delivers a mutable object that can be corrupted from outside.

Meanwhile the B2B approval chain (`draft → review → approved → shipped`) is a comment in `STATUS_FLOW`, not a type. Any status can transition to any other status. The wedge against paper.design is the approval workflow — but if a `draft` can call `ship()` and jump to shipped, it's not a workflow.

## What Changes

- **Immutable FoldState** — `cells` becomes readonly, entire state is `Readonly<FoldState>`
- **Exhaustive action handling** — all 7 `ActionData` variants must be handled (or dead ones removed)
- **Exhaustive event handling** — all `EventKind` variants handled or removed
- **Status state machine** — `DocumentStatus` becomes a true state machine where `draft` cannot call `ship()`
- **Project archive guard** — encoded as state, not a boolean

## Capabilities

- `FoldState` that cannot be corrupted by external mutation
- Actions that parse, serialize, AND execute — no silent drops
- Approval workflow that enforces the chain at compile time
- Archived projects that cannot be mutated

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `src/lib/core/fold.ts` | ~110 LOC | ~160 LOC (immutable state + exhaustive actions) |
| `src/lib/core/events.ts` | ~35 LOC | ~50 LOC (typed payloads or removal of dead kinds) |
| `src/lib/stores/status.ts` | ~80 LOC | ~120 LOC (state machine types + guarded transitions) |
| `src/lib/stores/asset-graph.ts` | ~380 LOC | ~400 LOC (archive guards) |
| **Total delta** | — | **~220 LOC** |

## Non-goals

- CRDT implementation (deferred per AGENTS.md)
- True event-sourcing with inverse events (v1 is fold-recompute)
- Multi-status workflows (e.g., parallel review chains)
