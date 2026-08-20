# Change: Build Collaboration

## Why

The collaboration seam has transport but no model. `src/lib/sync/yjs-doc.ts` (359 LOC) wraps a
Y.Doc, recursively encodes `NodeKind` ⇄ `Y.Map`, persists via `IndexeddbPersistence`, and exposes
`observe`/`applyUpdate`/`encodeStateVector` — real, working CRDT transport. But nothing in the app
reads from it. Mutations instead flow through `ValoricEvent` (`src/lib/core/events.ts`, the sole
mutation channel per `define-microkernel` law 2) and state lives in a localStorage Svelte
`writable<App>` (`src/lib/stores/document.ts`, 55 LOC).

`yjs-doc.ts` stores the IR *directly* and its header asserts "Y.Doc is the source of truth" — the
inverse of the microkernel hierarchy, where the IR/event log is canonical and replication is a layer
above it (law 1). Bet 2's falsifier — "two users edit offline, reconnect, converge"
(`define-product-bets`) — has no executable home. `references/patterns/ir-and-codegen.md` points at a
`collab-model.md` pattern that does not exist on disk. This change builds the model and wires the
transport under the kernel's hierarchy.

## What Changes

- **Makes the event log the mutation channel.** `dispatch()` appends a `ValoricEvent`; Yjs
  replicates *events*, never raw IR. The IR stays `fold(events)` — Yjs is replication, not source of
  truth (see `define-microkernel`).
- **Refactors `yjs-doc.ts`** from "Y.Doc holds the IR" to "Y.Doc replicates the event log": keep its
  codecs and IndexedDB wiring; repurpose around `ValoricEvent`.
- **Replaces the localStorage store** in `document.ts` with the Yjs/IndexedDB seam.
- **Adds a convergence property test** — the Bet 2 falsifier: two docs, concurrent offline edits,
  reconnect → identical `fold`.
- **Adds `references/patterns/collab-model.md`** — the collab model the patterns assume.

## Capabilities

- Event-log-as-CRDT: `ValoricEvent`s replicated through Yjs
- IndexedDB offline persistence (offline default, reload-survival)
- Provable convergence (concurrent edits → identical state)
- `collab-model.md` pattern documenting the model and the Yjs↔event-log contract

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| `src/lib/sync/yjs-doc.ts` | 359 | ~200 | Repurpose to event-log replication; drop recursive NodeKind codecs |
| `src/lib/stores/document.ts` | 55 | ~70 | Swap localStorage for Yjs seam; IR via `fold` |
| `src/lib/sync/event-log.ts` | 0 | ~120 | New: `dispatch` → Yjs txn; observe → re-fold |
| `src/lib/sync/convergence.test.ts` | 0 | ~80 | New: property test (Bet 2 falsifier) |
| `references/patterns/collab-model.md` | 0 | ~1 pattern | Fills the gap `ir-and-codegen.md` references |
| **Total delta** | — | **~470 LOC + 1 pattern** | Builds on existing 359 LOC transport |

## Non-goals

- The WebSocket relay server — infra, later (this produces correct local-first CRDT state; relaying is
  a separate task).
- Full OT — we use CRDTs, not operational transformation.
- Presence / multiplayer cursors — a later phase atop this seam.
- Replacing the IR or event-log kernel (`define-microkernel` owns those).

## Supersedes / aligns

- `define-microkernel` — law 1 (IR canonical) and law 2 (event log is the mutation channel); this
  wires replication *under* that hierarchy.
- `define-product-bets` Bet 2 — "built in" reference; makes its falsifier executable.
- `define-build-focus` — a `build-*` shipping unit; sequenced after the kernel it replicates.
- `references/patterns/ir-and-codegen.md` → fills its `collab-model.md` gap.
