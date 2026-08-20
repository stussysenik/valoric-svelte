# Tasks — Build Collaboration

**Phase dependencies:** 1 → 2 → 3 → 4 (each phase verifies before the next starts).
**Binary truth:** no checkbox ticks without terminal-verified evidence (`npx vitest run`, `npx tsc --noEmit`).

## Phase 1 — Event-log replication transport

- [ ] **1.1** Refactor `src/lib/sync/yjs-doc.ts`: replace IR storage (recursive NodeKind ⇄ Y.Map
  codecs, `setApp`/`getApp`) with event-log replication — a `Y.Array<Y.Map>` named `log`, an
  `appendEvent(e: ValoricEvent)` that transacts a push, and `getLog(): ValoricEvent[]`. Keep
  `IndexeddbPersistence`, `observe`, `applyUpdate`, `encodeStateVector`, `whenSynced`. Fix the header
  comment to "Yjs replicates the event log; the IR is `fold(events)`".
- [ ] **1.2** Add `src/lib/sync/event-log.ts`: a `CollaborationDoc` wrapping `YjsDocument`, exposing
  `dispatch(spec: EventSpec)` (assigns `i`, appends, persists) and `subscribe(fn)` that calls
  `fn(fold(getLog()))` on every log change. Import only `fold` + `ValoricEvent` types from `$core`.

**Verify:** `npx tsc --noEmit` green; `npx vitest run src/lib/sync` green.

## Phase 2 — Offline persistence + hydrate

- [ ] **2.1** Wire `IndexeddbPersistence` `synced` → initial `fold` → Svelte store. Until `synced`,
  the store holds a loading sentinel (not a blank canvas).
- [ ] **2.2** Replace `src/lib/stores/document.ts` localStorage load/save with the Yjs seam: the
  store is now `fold(getLog())`, persisted by IndexedDB, not `localStorage`. Remove `localStorage`
  usage and the `STORAGE_KEY` constant.

**Verify:** reload with no network → document hydrates from IndexedDB; `npx tsc --noEmit` green.

## Phase 3 — Convergence property test (Bet 2 falsifier)

- [ ] **3.1** Add `src/lib/sync/convergence.test.ts`: a property test that creates two
  `CollaborationDoc`s, applies disjoint concurrent `dispatch`es, exchanges updates via
  `encodeStateVector`/`applyUpdate`, and asserts `fold(a)` deep-equals `fold(b)`. Cover: concurrent
  `key` edits, concurrent `pointer` edits, and a mixed interleaving.

**Verify:** `npx vitest run src/lib/sync/convergence.test.ts` green.

## Phase 4 — Pattern doc + ship

- [ ] **4.1** Add `references/patterns/collab-model.md`: the event-log-as-CRDT model, the Yjs ↔
  event-log contract diagram, the write/read/hydrate/sync flow, offline-by-default rationale, and a
  note that `ir-and-codegen.md` pointed here. Forward-reference `define-microkernel` (laws) and
  `define-product-bets` (Bet 2).
- [ ] **4.2** Full gate: `npm run verify` (svelte-check + tsc + vitest + build) green.
- [ ] **4.3** Commit atomically.

**Verify:** clean `verify.sh` output; `collab-model.md` exists; commit on the branch.
