# Specification: Branded ID Types & Type-Safe Identities

## ADDED Requirements

### Requirement: Branded ID Types
Every identity in the system SHALL be a branded type that prevents confusion at compile time.

#### Scenario: Cannot confuse ProjectId with GraphId
- **GIVEN** a function `createGraph(orgId: OrgId, projectId: ProjectId, ...)`
- **WHEN** a developer accidentally passes a `GraphId` as `projectId`
- **THEN** TypeScript reports a compile error at the call site

#### Scenario: Cannot construct ID from arbitrary string
- **GIVEN** the `ProjectId` constructor
- **WHEN** a developer writes `const id: ProjectId = 'some-string'`
- **THEN** TypeScript reports a compile error — the constructor must be used

#### Scenario: Constructor validates format
- **GIVEN** the `NodeId` constructor with regex `^[a-z][a-z0-9-]{0,63}$`
- **WHEN** a developer calls `NodeId('UPPERCASE')`
- **THEN** the constructor throws with a descriptive error message

---

### Requirement: KnotVector Validation
NURBS knot vectors SHALL be guaranteed non-decreasing at construction time.

#### Scenario: Valid knot vector
- **GIVEN** the `KnotVector` constructor
- **WHEN** called with `[0, 0, 0, 1, 1, 1]`
- **THEN** it returns a valid `KnotVector`

#### Scenario: Invalid knot vector rejected
- **GIVEN** the `KnotVector` constructor
- **WHEN** called with `[3, 1, 2]`
- **THEN** it throws — non-decreasing invariant violated

---

### Requirement: Closed IR Algebra
The IR SHALL NOT contain `unknown` fields that break exhaustiveness.

#### Scenario: App has no fork field
- **GIVEN** the `App` type
- **WHEN** accessing `app.fork`
- **THEN** TypeScript reports `fork` does not exist on `App`

#### Scenario: Step.PRow carries its key
- **GIVEN** a `Step` value `{ t: 'PRow', key: 'item-123' }`
- **WHEN** resolving the row identity
- **THEN** the key is available in the type, not hidden in a comment

---

## MODIFIED Requirements

### Requirement: ID Construction at Boundaries
All ID creation SHALL go through constructor functions, not raw string assignment.

#### Scenario: Store creates project with constructor
- **GIVEN** the `assetGraph.createProject(...)` call
- **WHEN** a new project is created
- **THEN** `projectId` is created via `ProjectId()` constructor, not string template

#### Scenario: Parser produces branded IDs
- **GIVEN** `parseApp()` reading a cell
- **WHEN** the cell's `id` field is parsed
- **THEN** the result is `CellId`, not plain `string`
