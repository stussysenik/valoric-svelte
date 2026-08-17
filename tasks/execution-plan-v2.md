# Execution Plan — Local-First Multiplayer B2B Canvas

## Status: `-1 → 0` (wedge: local-first sync + multiplayer, falsifiable by real-time collaboration)

## Thesis

**Plasmic/QuantX** = cloud-first visual editors. They don't work offline, they don't sync peer-to-peer, and they don't scale to 1000x performance because their data model is DOM-based.

**Valoric's moat** = local-first (your disk is the source of truth) + CRDT sync (conflict-free multiplayer) + WASM kernel (1000x the JS seam) + real-time presence (cursors, selections, awareness).

**The claim:** two people on the same document, editing simultaneously, with zero server round-trip for convergence, and full offline support. If a feature needs a bridge, a sync, or an export to make that true, it is not built.

---

## Pillar 1: Local-First Storage Layer
**Falsifier:** Document survives hard reload with zero data loss; offline edits merge cleanly on reconnect.

### 1.1 CRDT Document Store
- `src/lib/sync/yjs-doc.ts` — Yjs document wrapper for the IR
- `src/lib/sync/persistence.ts` — IndexedDB persistence (local-only)
- Map the IR (cells, edges, nodes) to Yjs shared types (Y.Map, Y.Array, Y.Text)

### 1.2 Offline-First Sync
- `src/lib/sync/offline-queue.ts` — queue mutations when offline
- `src/lib/sync/merge.ts` — CRDT merge on reconnect
- Test: edit offline → reload → reconnect → no conflicts

---

## Pillar 2: Real-Time Sync + Presence
**Falsifier:** Two browser tabs show the same document with live cursors; edits converge in < 100ms.

### 2.1 WebSocket Relay
- `src/lib/sync/websocket-client.ts` — WebSocket connection to relay server
- Yjs sync protocol (y-websocket compatible)
- Auto-reconnect with exponential backoff

### 2.2 Presence + Awareness
- `src/lib/sync/presence.ts` — cursor position, selection, user info
- `src/lib/sync/awareness.ts` — who's online, what they're editing
- Render remote cursors on the canvas

---

## Pillar 3: 1000x Performance Layer
**Falsifier:** 10,000 node document edits at 60fps; fold evaluates in < 16ms.

### 3.1 Flat Data Structures
- Struct of Arrays (SoA) for nodes/cells — cache-friendly, vectorizable
- `src/lib/core/flat-ir.ts` — flat representation of the IR
- Integer-only coordinates, duration offsets (constructive data modeling)

### 3.2 Incremental Fold
- `src/lib/core/incremental-fold.ts` — only re-evaluate changed cells
- Dependency graph for minimal re-computation
- Test: change one cell → only dependent cells re-evaluate

### 3.3 Web Worker Compute
- `src/lib/worker/fold-worker.ts` — run fold in Web Worker
- Transferable ArrayBuffers for zero-copy messaging
- Main thread stays at 60fps even with heavy compute

---

## Pillar 4: Multiplayer Canvas
**Falsifier:** Two users drag nodes simultaneously; both see each other's changes in real-time.

### 4.1 Canvas Engine
- `src/lib/canvas/engine.ts` — infinite canvas (pan/zoom)
- `src/lib/canvas/nodes.ts` — node rendering (SoA for performance)
- `src/lib/canvas/cursors.ts` — remote cursor rendering
- `src/lib/canvas/selection.ts` — local + remote selection

### 4.2 Sync-Backed State
- Replace Svelte stores with Yjs-backed reactivity
- `document` store → Yjs Y.Map
- `history` store → Yjs undo/redo
- `selection` store → awareness

---

## Phase Map (ordered by falsifier)

| Phase | What | Falsifier | Status |
|-------|------|-----------|--------|
| **P1** | CRDT document store + IndexedDB | 12/12 sync tests pass | ✅ |
| **P2** | WebSocket sync + presence | Two tabs sync in real-time | ❌ |
| **P3** | Flat IR + incremental fold | 10K nodes at 60fps | ❌ |
| **P4** | Web Worker compute | Heavy fold doesn't block UI | ❌ |
| **P5** | Multiplayer canvas | Two users drag simultaneously | ❌ |

---

## What exists (from prior work)

- `src/lib/geometry/` — NURBS kernel (lerp → bezier → NURBS), tessellation ✅
- `src/lib/components/ThreeViewport.svelte` — Three.js 3D preview ✅
- `src/lib/sync/yjs-doc.ts` — CRDT document store (Yjs + IndexedDB) ✅
- `src/lib/sync/` — sync protocol (state vector + diff) ✅
- `src/lib/core/ir.ts` — closed algebra IR ✅
- `src/lib/core/fold.ts` — state = fold(events) ✅
- `src/lib/core/emit.ts` — IR → UI projection ✅

## What's missing (the actual product)

- [ ] WebSocket sync relay (y-websocket compatible)
- [ ] Presence + awareness (cursors, selections)
- [ ] 1000x performance (flat data + incremental fold + WASM)
- [ ] Multiplayer canvas (infinite canvas + remote cursors)
- [ ] Blender MCP client
- [ ] Production polish

## NOT PROVEN
- Visual quality of the canvas (user judges)
- Network boundary of the sync layer
- CRDT merge correctness under adversarial conditions
- WASM performance (requires Rust compilation)
