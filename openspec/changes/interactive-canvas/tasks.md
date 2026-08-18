# Tasks — Interactive Canvas

Phase dependencies: P1 → P2 → P3 (each phase gates the next).

## Phase 1 — Camera & Selection Foundation
- [ ] Create `src/lib/stores/camera.ts` — `{ x, y, z }` pan/zoom store with `pan()`, `zoom()`, `reset()`, screen↔world transform helpers
- [ ] Refactor `Canvas.svelte` to render nodes at world-positioned coordinates (absolute positioning with camera transform)
- [ ] Wire existing `selection` store to canvas clicks — selecting a node highlights it (already partially working, verify)

## Phase 2 — Add / Delete Nodes
- [ ] Extend `Toolbar.svelte` with add-node buttons for each `NodeKind` (Stack, Text, Button, Image, Grid, Input)
- [ ] Wire add actions to `document` store dispatches that append a node to the IR graph
- [ ] Implement delete: Backspace/Delete key removes the selected node from the graph
- [ ] Each new node gets a unique `NodeId` and a default position

## Phase 3 — Drag & Property Editing
- [ ] Implement pointer-drag on selected nodes to reposition (update node x/y in state)
- [ ] Wire `PropertyPanel.svelte` to the selected node — show editable fields based on `NodeKind`
- [ ] Property edits dispatch IR mutations through the `document` store (never bypass the fold)
- [ ] Verify: select → edit property → canvas updates within one frame

## Verification
- `npx svelte-check --tsconfig ./tsconfig.app.json` → 0 errors
- `npx vitest run` → all existing tests pass
- Manual: add node → drag → select → edit property → delete → all reflect in canvas + IR JSON tab
