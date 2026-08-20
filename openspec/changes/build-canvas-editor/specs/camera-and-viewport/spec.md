# Specification: Camera and Viewport

MODIFIED Requirements

### Requirement: Pan and zoom the canvas viewport
The system SHALL provide a `{x, y, z}` camera (see `camera.ts`) that pans and zooms the infinite canvas, matching the `canvas-engine.md` model. Zoom pivots toward the cursor; pan uses Alt+drag or middle-drag.

#### Scenario: Zoom toward cursor
- **WHEN** the user scrolls the wheel on the canvas
- **THEN** the camera zoom changes and the point under the cursor stays fixed on screen
- **AND** zoom is clamped to `[MIN_ZOOM, MAX_ZOOM]`

#### Scenario: Pan the viewport
- **WHEN** the user holds Alt (or the middle button) and drags on empty canvas space
- **THEN** the camera `{x, y}` shifts by the drag delta
- **AND** nodes move with the viewport (no per-node mutation)

#### Scenario: Zoom controls
- **WHEN** the user clicks the `+`, `−`, or reset button
- **THEN** zoom increases, decreases, or resets to `{x:0, y:0, z:1}`

### Requirement: Screen↔canvas coordinate transforms
The system SHALL convert between screen and canvas coordinates via `screenToCanvas` / `canvasToScreen` so hit-testing and drop placement are camera-correct.

#### Scenario: Drop lands at the right world position
- **WHEN** the user drops a palette brick onto the canvas while zoomed to `z: 2`
- **THEN** the node is placed at the world position under the cursor, not the screen position
- **AND** `screenToCanvas` is used for the conversion
