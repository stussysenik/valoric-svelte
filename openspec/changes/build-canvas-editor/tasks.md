# Tasks — Build Canvas Editor

Phase dependencies: P1 (verify done work) → P2 (consolidate) → P3 (edges) → P4 (auto-layout) → P5 (wire + verify).

## Phase 1 — Verify existing Phase 1-3 (already built, confirm green)
- [ ] Verify `camera.ts` pan/zoom/screen↔canvas transforms against `canvas-engine.md` model (`{x,y,z}`, zoom-toward-cursor, MIN/MAX_ZOOM)
- [ ] Verify `Canvas.svelte` camera transform, pan (Alt/middle-drag), wheel-zoom work without jitter
- [ ] Verify selection: click node → highlight + PropertyPanel load; click empty → deselect
- [ ] Verify add node (toolbar palette + drag-drop onto canvas), delete (Backspace/Delete), drag-reposition
- [ ] Verify PropertyPanel edits dispatch through `document` store (not in-place mutation) and canvas updates within one frame
- [ ] Grep all consumers of `nodeGraph`, `selectedNodeId`, `NodeGraphCanvas` before any retirement

## Phase 2 — Consolidate to one IR-backed canvas
- [ ] Demote `nodes.ts` `nodeGraph` store to an IR-derived view-model using `irToGraph`; drop the demo-data `onMount` seed
- [ ] Wire `irToGraph` as the derive path: structural IR edit → re-derive graph (keyed by IR version, not per-render to avoid id churn)
- [ ] Wire `graphToIr` + `core/edit.ts` as the write path: canvas edits (add/delete/move/edge) flow through the `document` store
- [ ] Migrate `NodeEdge.svelte` bezier math into an edge renderer inside `Canvas.svelte`
- [ ] Retire `NodeGraphCanvas.svelte`, `GraphNode.svelte`, `NodeEdge.svelte` once behavior is migrated; resolve the `graph` view-mode tab (merge into `visual` or drop)

## Phase 3 — Edges and bindings
- [ ] Render parent→child (and IR cell-wire) relationships as routed bezier curves in the unified canvas
- [ ] Implement connect-mode: click source node then target node → creates an edge, written through the `document` store
- [ ] Edges re-route live when nodes are dragged; selected edge is deletable
- [ ] Edge derive/write uses the IR as truth — never the retired flat store

## Phase 4 — Auto-layout wired
- [ ] Retarget the BFS auto-layout in `nodes.ts` to operate over IR-derived nodes/edges
- [ ] Trigger auto-layout from the unified toolbar; result writes node positions to the view-model (visual-only, not IR)
- [ ] Verify layout is deterministic and convergent (same graph → same layout)

## Phase 5 — Editor frame + live-preview host
- [ ] Add the tiled editor layout: canvas pane + slot for the preview pane (preview content is `live-preview-pane`)
- [ ] Confirm the canvas remains a pure IR projection after all wiring — no parallel source of truth remains

## Verification
- `npx svelte-check --tsconfig ./tsconfig.app.json` → 0 errors
- `npx vitest run` → all tests pass (including `tests/graph-to-ir.test.ts`)
- `openspec validate build-canvas-editor --strict --no-interactive` → valid
- Manual: add node → drag → connect two nodes (edge appears) → auto-layout → edit property → delete → all reflect in canvas + IR JSON tab; `grep -r nodeGraph src/` shows no remaining source-of-truth consumer
