# Specification: Node Editing

MODIFIED Requirements

### Requirement: Add a typed IR node to the canvas
The system SHALL add a new node of a given `NodeKind` to the IR graph via the toolbar palette or drag-drop, written through the `document` store (never a parallel store). New nodes get a unique id and a default position.

#### Scenario: Add a node from the palette
- **WHEN** the user clicks a palette brick (e.g. Text) or drags it onto the canvas
- **THEN** a new node is appended to the IR graph through the `document` store
- **AND** the node appears on the canvas at the drop position and is auto-selected

#### Scenario: Add writes through the IR only
- **WHEN** a node is added
- **THEN** the `document` store is the only source of truth that changes
- **AND** no disconnected `nodeGraph` store is mutated as the primary record

### Requirement: Drag to reposition a node
The system SHALL let the user drag a selected node to a new position; the position is visual state in the view-model, not IR truth.

#### Scenario: Drag repositions
- **WHEN** the user presses on a node and drags
- **THEN** the node follows the cursor in world space (delta divided by `$camera.z`)
- **AND** edges attached to it re-route live

### Requirement: Delete the selected node
The system SHALL remove the selected node via Backspace/Delete, written through the `document` store.

#### Scenario: Delete via keyboard
- **WHEN** a node is selected AND the user presses Delete or Backspace (not while typing in an input)
- **THEN** the node is removed from the IR graph
- **AND** the selection is cleared and edges to/from it are removed
