# Design: Build Canvas Editor

## The problem restated

The editor has two canvases and two sources of truth. `Canvas.svelte` is IR-backed and has Phase 1-3 working (camera, selection, add/delete, drag, property editing). `NodeGraphCanvas.svelte` + the `nodeGraph` store is a disconnected flat id-map that seeds demo data and never touches the IR — yet it is the only place edges and auto-layout exist. The converters `irToGraph`/`graphToIr` sit in `core/` unused by either canvas. The graph view and the IR never converge, so edges and auto-layout work only in a throwaway sandbox. This violates `define-microkernel` law #1: the IR is the source of truth, UI is a projection.

## The core decision — one canvas, IR-backed, graph view derived

Collapse to a **single IR-backed canvas**. `Canvas.svelte` is the editor; the `nodeGraph` store is demoted from source-of-truth to a **derived view-model** computed from the IR via `irToGraph`. Edges and auto-layout operate over IR-derived data and write back through the `document` store (via `graphToIr` + `core/edit.ts`), never a parallel store. `NodeGraphCanvas.svelte`, `GraphNode.svelte`, `NodeEdge.svelte`, and the standalone `nodeGraph` store are retired — their working behavior migrates into the unified canvas.

This makes the canvas a pure projection of the IR, which is exactly what `define-microkernel` requires.

## Paths considered

**Path A — keep two canvases, sync them.** Leave `Canvas.svelte` and `NodeGraphCanvas.svelte` both alive and add a bidirectional sync between the `document` store and the `nodeGraph` store, using `irToGraph`/`graphToIr` as the bridge.
- *Pros:* less code movement upfront; the graph canvas stays visually distinct.
- *Cons:* two sources of truth with a sync layer is the bug class this change exists to eliminate. Sync drift (positions, selection, edge set) becomes a permanent maintenance tax. Violates the "one truth" mandate in `_brief.md`. The demo-data seed in `onMount` still has no IR counterpart.

**Path B — one IR-backed canvas, graph view derived (chosen).** Retire the disconnected canvas and store; migrate edges + auto-layout into `Canvas.svelte`; derive the node graph from the IR.
- *Cons:* one source of truth, no sync layer, converters finally wired into the live flow. The `nodeGraph` store's useful parts (edge set, auto-layout algorithm) survive as IR-derived logic, not as independent state. Matches `define-microkernel` and the `canvas-engine.md` model (flat id-map of shapes, IR is truth).

Path B is the only one that honors the one-truth mandate. Path A's lower upfront cost is a loan repaid in sync bugs.

## How the pieces map

| Concern | Current home | New home |
|---------|--------------|----------|
| Camera `{x,y,z}` + transforms | `camera.ts` | unchanged (verify) |
| Selection | `selection.ts` | unchanged (verify) |
| Node CRUD + drag + properties | `Canvas.svelte` + `document` store | unchanged (verify) |
| Edge rendering (bezier) | `NodeEdge.svelte` (disconnected) | edge renderer in `Canvas.svelte`, edges derived from IR |
| Connect-mode (click two nodes → edge) | `NodeGraphCanvas.svelte` | `Canvas.svelte`, writes through `document` |
| Auto-layout (BFS) | `nodes.ts` `autoLayout()` (disconnected) | retargeted to IR-derived nodes, triggered from toolbar |
| Graph↔IR conversion | `core/ir-to-graph.ts`, `core/graph-to-ir.ts` (unused live) | wired into the canvas's derive/write path |

Positions (x/y) are visual-only state, not IR truth — `graph-to-ir.ts` already treats them as such ("graph positions are visual only, structure is semantic"). They stay in a view-model, not the IR, which is correct.

## Risks / trade-offs

- **Risk:** migrating edges/auto-layout loses behavior present in the disconnected canvas. *Mitigation:* migrate, don't rewrite — move `NodeEdge`'s bezier math and `nodes.ts` BFS into the unified canvas before retiring the old files; verify against the `canvas-editing` scenarios.
- **Risk:** `irToGraph` assigns fresh ids on each derivation (`nodeIdSeq`), so a naive derived view would churn identities on every change. *Mitigation:* derive once per structural edit (keyed by IR version/clock), not per render; reuse the existing `ChildEntry.id` as the stable shape id where available.
- **Risk:** retiring `nodeGraph` breaks the `graph` view-mode tab in `Canvas.svelte` and any consumer of `selectedNodeId`. *Mitigation:* grep all consumers before deletion; the `graph` tab becomes the unified canvas or is dropped if redundant with `visual` mode.
- **Risk:** positions live in a view-model that must survive pan/zoom and reload. *Mitigation:* keep the existing local `positions` overlay pattern in `Canvas.svelte` (already working); it is visual state, not IR state, and needs no persistence beyond the session.
