# Spec: Event-Log-as-CRDT

The event log is the mutation channel and the CRDT payload. `ValoricEvent`s are appended by
`dispatch()` and replicated through Yjs; the IR is always `fold(events)`. Yjs never stores raw IR.
Forward-references: `define-microkernel` (law 2 — event log is the mutation channel), `define-product-bets`
(Bet 2 local-first).

## ADDED Requirements

### Requirement: dispatch appends an event to the replicated log

`CollaborationDoc.dispatch(spec)` SHALL create a `ValoricEvent` (assigning sequence `i` from the log
length, timestamp, writer), append it to the `Y.Array` inside a Yjs transaction, so that Yjs emits an
`update` for peers.

#### Scenario: a key event is appended and observable
- **GIVEN** a `CollaborationDoc` with an empty log
- **WHEN** `dispatch({ k: 'key', p: { cell, val } })` is called
- **THEN** the `Y.Array` length becomes 1
- **AND** a subscriber receiving `fold(getLog())` is invoked with the folded IR reflecting `val`
- **AND** `encodeStateVector` reflects the new length

#### Scenario: dispatch is transactional
- **WHEN** two `dispatch` calls occur in the same synchronous tick
- **THEN** they are applied in a single Yjs transaction
- **AND** both events appear in the log with monotonic sequence numbers

### Requirement: the IR is derived, never stored

The Yjs doc SHALL contain only the event log (`Y.Array`); there is no `setApp`/`getApp` or
NodeKind-to-`Y.Map` encoding. The current IR is produced by `fold(getLog())` on every log change.

#### Scenario: no IR-level codecs exist in the sync layer
- **WHEN** the sync layer (`src/lib/sync/*.ts`) is read
- **THEN** it contains no reference to `NodeKind`, `cellToYMap`, or `nodeKindFromYMap`
- **AND** it imports only `fold` and `ValoricEvent`/`EventSpec` types from `$core`

#### Scenario: folding the log reproduces canonical state
- **GIVEN** a log with events `[{ key }, { pointer }, { key }]`
- **WHEN** `fold(getLog())` is called
- **THEN** the result equals `fold` applied to the same events in the kernel's `src/lib/core`

### Requirement: the sync layer depends on the kernel, never the reverse

`src/lib/sync` MAY import `fold` and event types from `$core`. `src/lib/core` SHALL import nothing
from `src/lib/sync`. The coupling is one-directional.

#### Scenario: kernel has no sync imports
- **WHEN** `src/lib/core/**` is searched for imports of `$sync` or `yjs`
- **THEN** zero matches are found
