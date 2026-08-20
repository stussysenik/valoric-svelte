# Specification: Auto-Layout

ADDED Requirements

### Requirement: Auto-arrange the IR graph hierarchically
The system SHALL arrange nodes in a hierarchical tree (root at top, children below) on demand, using the BFS layout currently in `nodes.ts` retargeted to IR-derived nodes and edges.

#### Scenario: Trigger auto-layout
- **WHEN** the user clicks the auto-layout control in the toolbar
- **THEN** nodes are positioned by BFS level from the root (screen) node
- **AND** the layout is deterministic — the same graph always yields the same positions

#### Scenario: Layout operates over the IR
- **WHEN** auto-layout runs
- **THEN** it reads the node/edge structure from the IR (via `irToGraph`), not from a disconnected store
- **AND** disconnected or unreachable nodes are left untouched

### Requirement: Layout writes positions only
Auto-layout changes node positions, which are visual state; it SHALL NOT alter IR structure (kinds, hierarchy, content).

#### Scenario: Positions are visual-only
- **WHEN** auto-layout completes
- **THEN** only node x/y in the view-model change
- **AND** the IR `document` store is not structurally mutated by the layout pass
- **AND** the activity log records the layout (positions are not persisted to the IR)
