# Change: Build Canvas Editor

## Why

The node-graph editor has drifted into **two parallel canvases with two sources of truth** — violating `define-microkernel` law #1 (IR is the source of truth; UI is a projection).

- `Canvas.svelte` (~453 LOC) is the IR-backed editor: reads/writes the `document` store via `core/edit.ts`, and Phase 1-3 of `interactive-canvas` (camera, selection, add/delete, drag, property editing) is DONE here.
- `NodeGraphCanvas.svelte` + `GraphNode.svelte` + `NodeEdge.svelte` + the `nodeGraph` store (`nodes.ts`, ~154 LOC) is a **disconnected second editor** on its own flat id-map. It seeds demo nodes on mount and never touches the IR — yet it is the only place edge rendering, connect-mode, and auto-layout live.

The converters `irToGraph`/`graphToIr` (`core/`) exist but are not wired into either canvas — so edges and auto-layout work in a throwaway sandbox, not the real editor.

## What Changes

- **One IR-backed canvas.** Retire the disconnected `NodeGraphCanvas`/`nodeGraph` store; migrate its working features (edge rendering, connect-mode, auto-layout) into `Canvas.svelte`.
- **Wire the converters.** The graph view derives from the IR via `irToGraph`; edits write back through the `document` store, never a parallel store.
- **Edges/bindings.** Parent→child and cell-wire relationships render as routed curves, editable via connect-mode.
- **Auto-layout wired.** The BFS layout in `nodes.ts` is retargeted to IR-derived nodes, triggered from the toolbar.
- **Editor frame.** Canvas + a tiled slot for the preview pane (preview content is `live-preview-pane`).

## Capabilities

Camera pan/zoom; add/edit/delete + drag of typed IR nodes; selection-driven PropertyPanel (all three verify existing work); edges/bindings via connect-mode; hierarchical auto-layout; editor frame hosting the canvas and the live-preview slot.

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| `Canvas.svelte` | ~453 | ~600 | Absorb edge render + connect-mode + auto-layout |
| `NodeGraphCanvas.svelte` | ~184 | 0 | Retired — migrated |
| `GraphNode.svelte` | ~88 | 0 | Retired |
| `NodeEdge.svelte` | ~37 | 0 | Migrated into Canvas |
| `nodes.ts` (nodeGraph) | ~154 | ~60 | Demoted to IR-derived view-model |
| `camera.ts` / `selection.ts` / `PropertyPanel.svelte` | ~270 | ~270 | Verify only |
| `core/ir-to-graph.ts` / `core/graph-to-ir.ts` | ~225 | ~225 | Wire into live flow |
| **Total delta** | — | **~200 LOC net, –2 canvases** | Consolidation |

## Non-goals

- Preview-pane content — that is `live-preview-pane`; this owns only the tiling frame.
- Fidelity arrow re-routing (tldraw-style) — deferred to an `edge-routing` change.
- Multiplayer cursors — deferred to `build-collaboration`.
- Mobile/touch — deferred (mobile is review-only).
- New `NodeKind` variants — see `define-microkernel` closed-algebra rule.

## Supersedes / aligns

- `interactive-canvas` — **superseded.** Phase 1-3 is done context here; this is the authoritative spec and adds the edges + auto-layout it deferred.
- `define-microkernel` — canvas reads/writes the IR only; UI is a projection.
- `define-build-focus` — shipping unit 3 (node-graph editor) + live-preview host.
- `live-preview-pane` — owns preview content; this owns the split layout that embeds it.
- `build-collaboration` — owns multiplayer cursors (non-goal here).
