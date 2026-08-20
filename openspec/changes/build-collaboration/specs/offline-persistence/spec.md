# Spec: Offline Persistence

The document lives in IndexedDB; offline is the reload-default. There is no `localStorage` document
store — persistence is owned by `IndexeddbPersistence`, and the Svelte store is derived from the
folded event log. Forward-references: `define-product-bets` Bet 2 (offline default), `define-microkernel`
(law 3 — fold is replayable, which is what makes hydrate-from-log correct).

## ADDED Requirements

### Requirement: the document persists to IndexedDB and survives reload

On load, `CollaborationDoc` SHALL wait for `IndexeddbPersistence` `synced`, then `fold` the
persisted log into the store. A document written offline SHALL be fully restored after a reload with
no network.

#### Scenario: reload restores the document from IndexedDB
- **GIVEN** a document with three dispatched events, persisted to IndexedDB
- **WHEN** the page is reloaded with no network
- **THEN** `whenSynced` resolves, `fold(getLog())` yields the same `App` as before reload
- **AND** the Svelte store reflects that `App` without a server round-trip

#### Scenario: no localStorage is used for the document
- **WHEN** `src/lib/stores/document.ts` and `src/lib/sync/**` are searched for `localStorage`
- **THEN** zero matches are found
- **AND** no `STORAGE_KEY` constant exists

### Requirement: loading states are designed, not blank

Until `whenSynced` resolves, the store SHALL hold a loading sentinel (not an empty `App`, not
`undefined`). The UI renders a designed loading state over it.

#### Scenario: first render before hydrate shows a loading state
- **GIVEN** a cold load (IndexedDB has data but `synced` has not fired)
- **WHEN** the document component renders
- **THEN** it shows a loading state, not a blank canvas
- **AND** once `synced` fires, it transitions to the hydrated document

### Requirement: offline edits append and merge

Edits made with no network SHALL append to the local log and persist to IndexedDB immediately. They
are not lost, and they merge with peer edits on reconnect (see `convergence`).

#### Scenario: offline edit persists before reconnect
- **GIVEN** no network
- **WHEN** `dispatch({ k: 'key', p: { cell, val } })` is called
- **THEN** the event is in the local log and persisted to IndexedDB
- **AND** `fold(getLog())` reflects it
- **AND** no error is thrown for lack of network
