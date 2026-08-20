# Specification: Editor Frame

ADDED Requirements

### Requirement: Host the canvas and the live-preview slot
The editor page SHALL lay out the IR-backed canvas beside (or toggle-tabbed with) a preview pane slot. The canvas is the composition surface; the preview slot is where the emitted page is shown.

#### Scenario: Canvas pane is the editor
- **WHEN** the user opens a project's editor
- **THEN** the IR-backed canvas is the primary interaction surface (pan/zoom, nodes, edges, selection)
- **AND** it reads/writes the IR only

#### Scenario: Preview slot is owned by live-preview-pane
- **WHEN** the preview slot is populated
- **THEN** the preview content (iframe emit, responsive toggles) is supplied by the `live-preview-pane` change
- **AND** this frame supplies only the tiling container, not the preview content

#### Scenario: No parallel source of truth remains
- **WHEN** the frame is wired
- **THEN** `grep -r nodeGraph src/` returns no remaining source-of-truth consumer
- **AND** the retired `NodeGraphCanvas`/`GraphNode`/`NodeEdge` components are deleted
- **AND** the canvas is a pure projection of the IR (per `define-microkernel`)
