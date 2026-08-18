# Change: Interactive Canvas

## Why

The current `Canvas.svelte` renders the IR as a static visual preview — you can
click to select nodes, but you cannot create, arrange, or delete them. The
canvas is a *viewer*, not an *editor*. The product thesis is "compose with
drag-and-drop on an infinite canvas" — that requires the canvas to be the
primary surface of interaction, not a read-only projection.

## What Changes

- The visual canvas becomes a **WYSIWYG editor**: click a node to select and
  edit its properties, drag to reposition, toolbar to add new node types
  (Stack, Text, Button, Image, Grid), delete with Backspace/Delete.
- A **toolbar palette** for adding nodes (the "drag n' drop compose" mode).
- **Selection state** drives the PropertyPanel — selecting a node surfaces
  its editable fields (content, direction, gap, src, etc.).
- The canvas uses absolute positioning so nodes can be freely placed, with
  pan/zoom camera (steal tldraw's camera math per `canvas-engine.md`).

## Capabilities

- Add a node of any `NodeKind` to the graph at a position
- Select a node (single click) — highlights and loads into PropertyPanel
- Drag a selected node to reposition it
- Delete the selected node
- Edit node properties via PropertyPanel, reflected live on canvas
- Pan and zoom the canvas viewport

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `Canvas.svelte` | ~200 LOC render-only | ~350 LOC editor + camera |
| `NodeGraphCanvas.svelte` | ~150 LOC basic | ~250 LOC with drag/select |
| `Toolbar.svelte` | ~100 LOC | ~150 LOC with add-node actions |
| `PropertyPanel.svelte` | ~120 LOC | ~200 LOC with edit bindings |
| `camera.ts` (new) | 0 | ~80 LOC pan/zoom store |
| **Total delta** | — | **~700 LOC** |

## Non-goals

- Auto-layout algorithm (deferred — exists in `core/` but not wired)
- Edge/arrow routing between nodes (tldraw bindings — deferred)
- Multiplayer cursors and presence (CRDT layer — deferred)
- Touch/gesture support for mobile canvas (mobile is review-only for now)
