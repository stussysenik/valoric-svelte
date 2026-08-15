# Pattern: Canvas Engine

The infinite canvas is the interaction substrate. tldraw, Excalidraw, Penpot,
drawio, and paper.design all share one engine shape. We don't need to rebuild it
— we need to *choose which of valoric's needs it serves*.

## The canonical engine model

```
Canvas
  ├─ camera: { x, y, z }            ← pan/zoom transform
  ├─ shapes: Map<id, Shape>          ← FLAT id-map (not a tree)
  │    └─ Shape { id, type, x, y, w, h, rotation, props, parentId? }
  ├─ selection: Set<id>
  ├─ tool: ToolId
  ├─ brushes (in-progress gestures)
  └─ snap/grid config
```

Rendering is `shapes → screen` via the camera transform. Interaction is
`screen → shapes` via the inverse transform. Everything else (drag, resize,
rotate, draw) is a gesture that mutates a shape's props.

## What the cloned OSS teach

- **tldraw** (`oss/tldraw`): the reference. A `ShapeStore` with derived
  `bindings` and `arrows` as first-class shape types; a `Page` with child
  shapes; reactive via a store. The arrow-binding algorithm (closest-point
  attachment) is the hard bit and it's solved there. *If valoric needs
  node-graph arrows that re-route, read tldraw's bindings code.*
- **Excalidraw** (`oss/excalidraw`): scene as a flat element array, with a
  `git`-style rough rendering and a very good **export pipeline** (PNG/SVG with
  background/embedding options). *Takeaway for valoric: the export dialog and
  the "copy to clipboard as PNG" UX.*
- **Penpot** (`oss/penpot`): frames (artboards) + flex/grid layout on nodes +
  component overrides. The most "production design tool" of the set.
- **drawio** (`oss/drawio`): the graph-layout side — hierarchical and organic
  auto-layout of node-link diagrams. *If valoric's node graph needs auto-arrange,
  drawio's layout algorithms are the primitive.*

## What valoric actually needs

valoric's Canvas is a **node-graph editor**, not a freehand canvas. So the
relevant subset is:

| Need | Primitive |
|------|-----------|
| Pan/zoom camera | tldraw's camera (simple) |
| Nodes as typed shapes | valoric's IR nodes → shapes |
| Edges/arrows that re-route | tldraw's bindings |
| Auto-layout of the graph | drawio's layouts |
| Export the canvas as PNG/SVG | Excalidraw's export pipeline |
| Live preview of the *emitted* page | a second tiled pane, eval-ing the IR |

**Decision point:** does valoric build its own minimal canvas (the app already
has `Canvas.svelte` + `TreeNode.svelte`) or adopt tldraw's engine? For
*speed to B2B*, build the minimal custom one (the node-graph UX is specific);
for *canvas fidelity*, wrap tldraw. The recon says: **build custom, steal
tldraw's binding and camera math.** The IR is the source of truth; the canvas
is just one renderer of it.
