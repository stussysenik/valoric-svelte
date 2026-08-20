# Specification: Edges and Bindings

ADDED Requirements

### Requirement: Render edges between nodes
The system SHALL render the IR's structural relationships (parent→child and cell-wires) as routed curves on the canvas. Edges are derived from the IR, not stored in a parallel flat store.

#### Scenario: Edges derive from the IR
- **WHEN** the IR graph has a parent node with children
- **THEN** a curved edge renders from each parent to each child
- **AND** the edge set is computed via `irToGraph`, not read from a standalone `nodeGraph` store

#### Scenario: Edges re-route on drag
- **WHEN** the user drags a node that has incident edges
- **THEN** the attached edges re-route live to follow the node's new position

### Requirement: Create edges via connect-mode
The system SHALL let the user create an edge by entering connect-mode and clicking a source node then a target node. The new edge is written through the `document` store into the IR.

#### Scenario: Connect two nodes
- **WHEN** the user activates connect-mode, clicks a source node, then clicks a target node
- **THEN** an edge is created between them and persisted through the `document` store
- **AND** connect-mode exits after the edge is created

#### Scenario: Cancel connect-mode
- **WHEN** the user activates connect-mode but clicks empty space or toggles it off
- **THEN** no edge is created and the pending source is cleared

### Requirement: Delete an edge
The system SHALL let the user remove a selected edge via Backspace/Delete, written through the `document` store.

#### Scenario: Delete a selected edge
- **WHEN** an edge is selected AND the user presses Delete
- **THEN** the edge is removed from the IR
- **AND** the canvas re-renders without it

### Requirement: Edge routing is the simple baseline
Edges use a center-to-center bezier (migrated from `NodeEdge.svelte`). Closest-point / tldraw-style re-routing is explicitly out of scope — see non-goals and the deferred `edge-routing` change.

#### Scenario: Baseline curve renders
- **WHEN** an edge exists between two nodes
- **THEN** a cubic bezier connects them with an arrow/dot indicator
- **AND** the curve does NOT re-route around node boundaries (baseline only)
