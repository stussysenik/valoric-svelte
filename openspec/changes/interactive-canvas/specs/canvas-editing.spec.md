# Specification: Canvas Editing

## ADDED Requirements

### Requirement: Add Node to Canvas
The system SHALL allow the user to add a new node of a specified `NodeKind` to the canvas via a toolbar action.

#### Scenario: Add a text node
- **WHEN** the user clicks the "Text" button in the toolbar
- **THEN** a new `NText` node with default content "New text" is added to the IR graph at position (100, 100)
- **AND** the node is immediately visible on the canvas
- **AND** the node is auto-selected

#### Scenario: Add a stack node
- **WHEN** the user clicks the "Stack" button in the toolbar
- **THEN** a new `NStack` node with `dir: 'dv'` and `gap: 'between'` is added
- **AND** the stack renders as a flex column container on the canvas

---

### Requirement: Select Node
The system SHALL allow the user to select a single node by clicking it.

#### Scenario: Click to select
- **WHEN** the user clicks a rendered node on the canvas
- **THEN** that node becomes the active selection (highlighted with accent border)
- **AND** the PropertyPanel displays the selected node's editable properties

#### Scenario: Click empty space to deselect
- **WHEN** the user clicks empty canvas area
- **THEN** the current selection is cleared
- **AND** the PropertyPanel shows empty state

---

### Requirement: Delete Selected Node
The system SHALL allow the user to delete the currently selected node.

#### Scenario: Delete via keyboard
- **WHEN** a node is selected AND the user presses Delete or Backspace
- **THEN** the node is removed from the IR graph
- **AND** the selection is cleared
- **AND** the canvas re-renders without the deleted node

---

### Requirement: Edit Node Properties
The system SHALL allow the user to edit the selected node's properties via the PropertyPanel.

#### Scenario: Edit text content
- **WHEN** an `NText` node is selected AND the user changes the content field in PropertyPanel
- **THEN** the canvas reflects the new text content immediately
- **AND** the IR document is updated through the fold (not mutated in place)

#### Scenario: Edit stack direction
- **WHEN** an `NStack` node is selected AND the user changes direction from vertical to horizontal
- **THEN** the canvas re-renders the stack with `flex-direction: row`

---

### Requirement: Pan and Zoom Canvas
The system SHALL support pan and zoom navigation of the canvas viewport.

#### Scenario: Zoom in
- **WHEN** the user scrolls up on the canvas (or uses zoom control)
- **THEN** the camera zoom increases and nodes render larger

#### Scenario: Pan
- **WHEN** the user clicks and drags empty canvas space
- **THEN** the camera pans and the viewport shifts
