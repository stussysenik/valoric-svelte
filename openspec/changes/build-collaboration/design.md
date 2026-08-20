# Design: Build Collaboration

## The problem restated

The app has a working CRDT transport (`src/lib/sync/yjs-doc.ts`, 359 LOC) that nothing uses, a
canonical event log (`src/lib/core/events.ts`) that nothing replicates, and a localStorage document
store (`src/lib/stores/document.ts`) that is the opposite of local-first. The transport and the kernel
are disconnected, and the transport's own model — "Y.Doc is the source of truth" — inverts the
microkernel hierarchy. The job is to wire replication *under* the kernel so the event log stays the
mutation channel and the IR stays canonical.

## The core decision — event log is the CRDT payload, Yjs is the replication layer

**The event log is the source of truth; Yjs replicates events, never the IR.** A mutation is a
`ValoricEvent` appended by `dispatch()`; Yjs stores and syncs the *log*; the IR is always
`fold(events)`. Yjs is a replication layer above the kernel, not a replacement for it. This is
`define-microkernel` law 1 (IR canonical) and law 2 (event log is the mutation channel) applied to
multiplayer.

This is the load-bearing choice because it preserves the kernel's guarantees: `fold` stays pure,
deterministic, and convergent (law 3); undo stays a read of the log (law 5); and the closed algebra
stays closed (law 4) — Yjs never introduces a new node kind, it only moves events.

## Two paths considered

### Path A — event log as CRDT payload (chosen)

`dispatch()` appends a `ValoricEvent` to a `Y.Array<Y.Map>` inside the Y.Doc. Each event is an
opaque, immutable record (`{ i, t, w, k, p }`). Yjs converges the array across peers; every peer
locally runs `fold(events)` to derive the IR. The existing `yjs-doc.ts` codecs (NodeKind ⇄ Y.Map)
are dropped — events are the unit, not nodes — but its IndexedDB wiring, `observe`, `applyUpdate`,
`encodeStateVector`, and transactional `transact` are kept and repurposed.

*Pros:* the kernel's laws hold unchanged; the log is the audit trail *and* the sync wire format
(no dual representation); convergence is a property of the CRDT array, provable by a property test;
offline edits are just local appends that merge on reconnect. *Cons:* every change re-folds the log
(cheap — the log is small and `fold` is pure); event payloads must be JSON-serializable into Y.Map
values (already true for the two existing kinds).

### Path B — Yjs holds the IR directly (rejected)

This is what `yjs-doc.ts` does today: each node is a `Y.Map`, kids a `Y.Array`, and Yjs converges the
tree. It is rejected because it makes Yjs the source of truth, demoting the event log to an
afterthought. Without the log, undo is no longer a read (breaks law 5), there is no append-only audit
trail, and the IR can no longer be derived by a pure `fold` (breaks law 3). It also duplicates state:
the IR tree *and* the event log would both exist, and keeping them consistent is the hard problem.
The recursive NodeKind codecs are the symptom of this — they encode the whole algebra into the
replication layer, coupling Yjs to every `NodeKind` variant.

Path A keeps the coupling one-directional: the kernel knows nothing about Yjs; Yjs knows only that
it moves `ValoricEvent`s.

## The Yjs ↔ event-log contract

```
Kernel (owns truth)                     Replication (moves events)
─────────────────────                   ────────────────────────────
dispatch(spec)                          YjsDocument
  → createEvent(spec, i, w)              ├─ log: Y.Array<Y.Map>   ← the replicated log
  → append to Y.Array (transact)         ├─ indexeddb: offline persistence
  → Yjs emits 'update'                   ├─ onUpdate → applyUpdate (remote)
                                         ├─ encodeStateVector → diff for peers
observe(log) → fold(log) → App           └─ whenSynced → hydrate from IndexedDB
  → document store → UI
```

- **Write:** `dispatch` → `Y.transact` append → Yjs `update` event → peers `applyUpdate`.
- **Read:** `observe(log)` → `fold(events)` → `App` → Svelte store → UI. The UI never sees Y.Maps.
- **Hydrate:** on load, `IndexeddbPersistence` `synced` → `fold` the persisted log → first render.
- **Sync (later):** `encodeStateVector` against a peer's vector → send only missing events.

The kernel imports nothing from `src/lib/sync`. The sync layer imports `fold` and `ValoricEvent`
types only. One-directional dependency.

## Offline and convergence

Offline is the default because the log lives in IndexedDB and `fold` is local. A user edits → events
append locally → persisted. On reconnect, Yjs merges both peers' arrays; CRDT guarantees the merged
array is identical regardless of order; `fold` of that array is therefore identical state. This is
the Bet 2 falsifier, and it is a property test in `convergence.test.ts`: two docs, disjoint concurrent
edits, exchange updates, assert `fold(a)` deep-equals `fold(b)`.

## Risks / trade-offs

- **Risk:** re-folding the whole log on every event is too slow for large documents. *Mitigation:*
  `fold` is pure and the log is append-only — a fold cache (last head + new events) is a constant-time
  fold; defer only if measurement proves it needed (right-sized performance, per §1).
- **Risk:** `IndexeddbPersistence` is async; first render could flash empty. *Mitigation:* `whenSynced`
  gates the initial `fold`; until then the UI shows a designed loading state, not a blank canvas.
- **Risk:** the existing recursive NodeKind codecs (150+ LOC) get deleted and someone re-implements
  IR-level sync later. *Mitigation:* the codecs are the wrong abstraction (Path B); event-log sync
  needs no node-level encoding. The deletion is the point.
- **Risk:** two peers `dispatch` the same `i` sequence after reconnect. *Mitigation:* `i` is assigned
  at append time from the Y.Array length (monotonic per-peer); Yjs merges by content, not `i`, so
  duplicates are impossible — `i` is a local label, not a coordination point.
