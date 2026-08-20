# Spec: Convergence

Concurrent edits — offline or across peers — converge to identical state with no server round-trip.
This is the CRDT property and the executable form of `define-product-bets` Bet 2's falsifier: "two
users edit offline, reconnect, converge to identical state." Convergence is proven by a property test,
not a screenshot. Forward-references: `define-microkernel` law 3 (fold is convergent), `event-log-crtd`
(the log is the CRDT payload).

## ADDED Requirements

### Requirement: concurrent edits converge to identical state

Given two replicas of a document that each apply disjoint edits, then exchange updates, `fold` of
both logs SHALL be deeply equal — regardless of edit order or interleaving.

#### Scenario: concurrent key edits converge
- **GIVEN** two `CollaborationDoc`s sharing an initial log
- **WHEN** doc A dispatches `{ key: cell1 }` and doc B dispatches `{ key: cell2 }` concurrently
- **AND** they exchange updates via `encodeStateVector` / `applyUpdate`
- **THEN** `fold(a.getLog())` deep-equals `fold(b.getLog())`
- **AND** both logs contain both events

#### Scenario: concurrent pointer edits converge
- **GIVEN** two `CollaborationDoc`s sharing an initial log
- **WHEN** A dispatches `{ pointer: action1 }` and B dispatches `{ pointer: action2 }` concurrently
- **AND** they exchange updates
- **THEN** `fold(a)` deep-equals `fold(b)`

#### Scenario: mixed interleaving converges
- **GIVEN** two docs with a sequence of interleaved key and pointer events in opposite orders
- **WHEN** they exchange updates
- **THEN** `fold(a)` deep-equals `fold(b)`
- **AND** the resulting `App` is the same as a single-threaded `fold` of the union of events

### Requirement: convergence needs no server round-trip

Merging two replicas' state SHALL be computable peer-to-peer from their Yjs state vectors and
updates, with no authoritative server.

#### Scenario: merge is local
- **GIVEN** docs A and B with divergent logs
- **WHEN** A calls `encodeStateVector` and B replies with the diff update
- **THEN** applying the update yields convergence
- **AND** no network request is made during the merge

### Requirement: the property test is the Bet 2 falsifier

`src/lib/sync/convergence.test.ts` SHALL exist and encode the scenarios above. It is the concrete,
disprovable test named in `define-product-bets` Bet 2.

#### Scenario: the test fails without CRDT merge
- **GIVEN** the test's merge step is commented out
- **WHEN** the test runs
- **THEN** it fails (proving the test is real, not a green noop)

#### Scenario: the test passes with merge
- **GIVEN** the merge step is present
- **WHEN** the test runs
- **THEN** it passes
