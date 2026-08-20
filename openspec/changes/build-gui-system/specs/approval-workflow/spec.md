# Specification: Per-Output Approval Workflow

## MODIFIED Requirements

### Requirement: Approval status is per-output
Approval state SHALL live on each `Output` in the asset graph, not in a global store.

#### Scenario: Two outputs, independent status
- **GIVEN** a project with Output A (draft) and Output B (review)
- **WHEN** the user advances Output B to `approved`
- **THEN** Output A remains `draft` — status is independent per output

#### Scenario: Editor reflects active output
- **GIVEN** the editor open on Output A in `review`
- **WHEN** the status bar renders
- **THEN** it shows `review` with an "Approve" action for Output A

### Requirement: Status advances through the defined chain
Output status SHALL follow `draft → review → approved → shipped` via `OutputAction`, using `assetGraph.changeOutputStatus`.

#### Scenario: Submit for review
- **GIVEN** an output in `draft`
- **WHEN** `changeOutputStatus(orgId, projectId, outputId, 'submit', actor)` is called
- **THEN** the output status becomes `review`

#### Scenario: Approve
- **GIVEN** an output in `review`
- **WHEN** `changeOutputStatus(..., 'approve', actor)` is called
- **THEN** the output status becomes `approved`

#### Scenario: Ship
- **GIVEN** an output in `approved`
- **WHEN** `changeOutputStatus(..., 'ship', actor)` is called
- **THEN** the output status becomes `shipped`

#### Scenario: Reject returns to draft
- **GIVEN** an output in `review`
- **WHEN** `changeOutputStatus(..., 'reject', actor)` is called
- **THEN** the output status becomes `draft`

#### Scenario: Invalid transition refused
- **GIVEN** an output in `draft`
- **WHEN** `changeOutputStatus(..., 'approve', actor)` is called (skipping review)
- **THEN** the transition is refused — status stays `draft`

### Requirement: Approval actions are audit-ed
Every status transition SHALL record an audit entry via the asset graph's `audit`.

#### Scenario: Transition creates audit entry
- **GIVEN** an output in `review`
- **WHEN** it is approved
- **THEN** an audit entry `{ action: 'output.status_changed', actor, target }` exists in `auditForOrg`
