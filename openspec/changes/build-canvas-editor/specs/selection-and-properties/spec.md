# Specification: Selection and Properties

MODIFIED Requirements

### Requirement: Single selection drives the PropertyPanel
The system SHALL allow exactly one node to be selected at a time; selecting it loads its editable fields into the PropertyPanel. Clicking empty canvas clears the selection.

#### Scenario: Click to select
- **WHEN** the user clicks a rendered node
- **THEN** that node becomes the active selection (highlighted)
- **AND** the PropertyPanel displays the node's editable properties for its `NodeKind`

#### Scenario: Click empty space to deselect
- **WHEN** the user clicks empty canvas area
- **THEN** the selection is cleared
- **AND** the PropertyPanel shows its empty state

### Requirement: Property edits dispatch through the fold
Editing a property in the PropertyPanel SHALL mutate the IR through the `document` store via `core/edit.ts` and reflect on the canvas within one frame. No in-place mutation.

#### Scenario: Edit text content
- **WHEN** an `NText` node is selected AND the user changes its content field
- **THEN** the canvas reflects the new content within one frame
- **AND** the IR document is updated through the `document` store, not mutated in place

#### Scenario: Edit stack direction
- **WHEN** an `NStack` node is selected AND the user toggles direction
- **THEN** the canvas re-renders with the new `flex-direction`
- **AND** the change is IR-backed

#### Scenario: Every edit is fold-backed
- **WHEN** any property edit occurs
- **THEN** the update dispatches through the `document` store's update path
- **AND** the activity log records the change (see `record()`)
