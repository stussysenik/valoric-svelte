# Specification: Parse & Serialize Hardening

## ADDED Requirements

### Requirement: No Blind Casts at Boundaries
The parser SHALL NOT use `okAs<T>(value as T)` to trust data without validation.

#### Scenario: Explicit construction
- **GIVEN** `readSource` parsing `{ t: 'SCell', id: 'cell-1' }`
- **WHEN** constructing the result
- **THEN** it uses `ok({ t: 'SCell' as const, id: ... })` — no cast

#### Scenario: okAs removed
- **GIVEN** the `parse.ts` file
- **WHEN** searching for `okAs`
- **THEN** zero results — the function is deleted

---

### Requirement: Exhaustive Switches
Every switch over a closed union SHALL have no default case — adding a variant breaks the build.

#### Scenario: exprToJson exhaustiveness
- **GIVEN** `Expr` union has 5 variants
- **WHEN** `exprToJson` switches over them
- **THEN** all 5 are handled — no `default` case

#### Scenario: Compile error on new variant
- **GIVEN** a developer adds `XNewExpr` to the `Expr` union
- **WHEN** running `npx tsc --noEmit`
- **THEN** `exprToJson` errors with "not exhaustive" — forces handler implementation

---

### Requirement: Type-Directed Literal Parsing
`readLitVal` SHALL parse values according to their expected type, not assume `TStr`.

#### Scenario: Array of numbers
- **GIVEN** `readLitVal([1, 2, 3], path, { t: 'TList', of: { t: 'TInt' } })`
- **WHEN** parsing the array
- **THEN** each item is parsed as `TInt`, producing `VList<TInt>[1, 2, 3]`

#### Scenario: Array of strings
- **GIVEN** `readLitVal(['a', 'b'], path, { t: 'TList', of: { t: 'TStr' } })`
- **WHEN** parsing the array
- **THEN** each item is parsed as `TStr`, producing `VList<TStr>['a', 'b']`

---

### Requirement: Event Deserialization Validates
`jsonToEvent` SHALL validate all fields and return a `Result<ValoricEvent>`.

#### Scenario: Valid event
- **GIVEN** `{ i: 5, t: 1234567890, w: 'human', k: 'key', p: { cell: 'c1', val: { t: 'VStr', s: 'hi' } } }`
- **WHEN** calling `jsonToEvent`
- **THEN** returns `ok({ i: 5, t: 1234567890, w: 'human', k: 'key', p: ... })`

#### Scenario: Invalid writer
- **GIVEN** `{ i: 5, t: 1234567890, w: 'hacker', k: 'key', p: {} }`
- **WHEN** calling `jsonToEvent`
- **THEN** returns `fail('G1Shape', 'w', 'invalid writer: "hacker"')`

#### Scenario: Missing field
- **GIVEN** `{ i: 5, t: 1234567890, w: 'human' }` (missing `k`)
- **WHEN** calling `jsonToEvent`
- **THEN** returns `fail('G1Shape', 'k', 'expected string, got undefined')`

---

### Requirement: Typed Event Payloads
`ValoricEvent` SHALL be a discriminated union where each kind carries a typed payload.

#### Scenario: Key event payload
- **GIVEN** `ValoricEvent` with `k: 'key'`
- **WHEN** accessing `p`
- **THEN** TypeScript knows `p` is `{ cell: CellId; val: Val }`

#### Scenario: Exhaustive applyEvent
- **GIVEN** the `applyEvent` function
- **WHEN** switching over `e.k`
- **THEN** TypeScript forces a case for every event kind — no default

---

## MODIFIED Requirements

### Requirement: Refusal Carries Context
Every parse failure SHALL include the path and a descriptive message.

#### Scenario: Missing field refusal
- **GIVEN** parsing `{ id: 'c1' }` as a Cell (missing `ty`)
- **WHEN** the refusal is returned
- **THEN** path is `$.ty` and message is `expected string, got undefined`

#### Scenario: Type mismatch refusal
- **GIVEN** parsing `{ ty: 'invalid' }`
- **WHEN** the refusal is returned
- **THEN** message includes `unknown type: "invalid"`
