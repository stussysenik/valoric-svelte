# Specification: Immutable Fold & State Machine Encoding

## ADDED Requirements

### Requirement: Immutable FoldState
The fold state SHALL be immutable after construction — no external mutation permitted.

#### Scenario: Cells cannot be mutated
- **GIVEN** a `FoldState` returned by `fold(events, app)`
- **WHEN** any code attempts `state.cells['x'] = newValue`
- **THEN** TypeScript reports a compile error — `cells` is readonly

#### Scenario: Fold returns new state
- **GIVEN** `fold(events, app)` produces state S1
- **WHEN** `fold(events + [newEvent], app)` produces state S2
- **THEN** S1 is unchanged (referential transparency)

---

### Requirement: Exhaustive Action Handling
Every `ActionData` variant SHALL have a corresponding implementation in the fold.

#### Scenario: AAppend appends to list
- **GIVEN** a `FoldState` with a list cell `[1, 2, 3]`
- **WHEN** an `AAppend` action is applied
- **THEN** the list cell becomes `[1, 2, 3, newItem]`

#### Scenario: ADrop removes from list
- **GIVEN** a `FoldState` with a list cell `[1, 2, 3]`
- **WHEN** an `ADrop` action is applied
- **THEN** the specified item is removed

#### Scenario: No silent drops
- **GIVEN** any `ActionData` variant
- **WHEN** dispatched through `applyAction`
- **THEN** the state is actually modified (not a no-op)

---

### Requirement: Status State Machine
Status transitions SHALL be encoded as a state machine that prevents invalid jumps.

#### Scenario: Draft can only submit to review
- **GIVEN** a `DraftStatus`
- **WHEN** `.submit()` is called
- **THEN** it returns `ReviewStatus`
- **AND** `.ship()` does not exist — compile error

#### Scenario: Shipped is terminal
- **GIVEN** a `ShippedStatus`
- **WHEN** any transition method is attempted
- **THEN** no method exists to leave shipped — compile error

#### Scenario: Reject returns to draft
- **GIVEN** a `ReviewStatus`
- **WHEN** `.reject()` is called
- **THEN** it returns `DraftStatus`

#### Scenario: No teleportation
- **GIVEN** a `DraftStatus`
- **WHEN** attempting to reach `ApprovedStatus` without going through `ReviewStatus`
- **THEN** TypeScript prevents it — no method chain exists

---

### Requirement: Archive Guard
Operations on archived projects SHALL be refused.

#### Scenario: Cannot create graph on archived project
- **GIVEN** a project with `archived: true`
- **WHEN** `createGraph(projectId, ...)` is called
- **THEN** the operation is refused (no-op or error)

#### Scenario: Cannot add output to archived project
- **GIVEN** a project with `archived: true`
- **WHEN** `addOutput(projectId, ...)` is called
- **THEN** the operation is refused

---

## MODIFIED Requirements

### Requirement: EventKind Exhaustiveness
Every `EventKind` SHALL have a meaningful handler in the fold.

#### Scenario: No no-op cases
- **GIVEN** the `applyEvent` switch
- **WHEN** a new `EventKind` is added
- **THEN** TypeScript forces a handler implementation (exhaustiveness check)

#### Scenario: Dead variants removed
- **GIVEN** `EventKind = 'key' | 'pointer'` (if struct/mark removed)
- **WHEN** a `struct` event is dispatched
- **THEN** TypeScript reports compile error — variant does not exist
