# Execution Plan — NURBS Kernel + 3D Web Emit + App Finish

## Status: `-1 → 0` (wedge: geometry kernel + 3D web emit, falsifiable by green gates + rendered NURBS surface)

## Chunk lineage
- Parent: `DOCS/VISION-LOCK.md` → geometry-and-3d-emit.md pattern
- Source head: `main` (valoric-svelte)
- Isolated scope: `src/lib/geometry/`, `src/lib/mcp/`, `src/lib/components/ThreeViewport.svelte`
- Inherited contracts: IR (closed algebra), fold (state = fold(emit)), emit (IR → UI)

---

## Phase 1: NURBS Geometry Kernel (vanilla TS) ✅
**Falsifier:** `tests/geometry.test.ts` — 27/27 tests pass. NURBS circle evaluates to unit circle, tessellation produces correct mesh topology.

- [x] `src/lib/geometry/types.ts` — Vec3, TriangleMesh, NURBSSurface types
- [x] `src/lib/geometry/lerp.ts` — linear interpolation
- [x] `src/lib/geometry/bezier.ts` — de Casteljau algorithm
- [x] `src/lib/geometry/nurbs.ts` — Cox-de Boor, surface eval, tessellation
- [x] `src/lib/geometry/mesh.ts` — mesh utilities
- [x] `tests/geometry.test.ts` — 27 tests, all green

## Phase 2: Three.js Viewport ✅
**Falsifier:** `ThreeViewport.svelte` renders a NURBS surface mesh in-browser. Build succeeds (vite build → dist/assets).

- [x] Install `three` + `@types/three`
- [x] `src/lib/geometry/three-bridge.ts` — Mesh → BufferGeometry
- [x] `src/lib/components/ThreeViewport.svelte` — scene, camera, renderer, orbit controls
- [x] `src/lib/stores/mesh.ts` — current mesh store
- [x] `src/lib/templates/nurbs-surface.ts` — NURBS surface generators
- [x] Integrate into Canvas.svelte (conditional 2D/3D rendering)
- [x] Update PromptPanel.svelte (3D keyword matching)
- [x] Build succeeds (vite build → dist/assets)

## Phase 3: Blender MCP Client 🔄
**Falsifier:** `tests/blender-mcp.test.ts` — client constructs valid JSON-RPC messages, parses tool responses.

1. Create `src/lib/mcp/blender.ts` — MCP JSON-RPC client (WebSocket)
2. Create `tests/blender-mcp.test.ts` — protocol correctness
3. Wire a "Send to Blender" button in the UI

## Phase 4: NURBS Template + App Integration ✅ (partial)
**Falsifier:** App builds without errors, NURBS surface renders in ThreeViewport, prompt → 3D preview works.

- [x] Create `src/lib/templates/nurbs-surface.ts` — NURBS surface generators
- [x] Wire into PromptPanel (new keyword: "nurbs", "surface", "3d")
- [x] Add 3D preview to Canvas (conditional rendering)
- [x] Verify full app: `vite build` green
- [ ] Extend IR: add `NSurface` node kind (deferred — full IR integration is a larger change)

## Phase 5: Application Polish
**Falsifier:** Cumulative gate (`./verify.sh`) green, app serves without errors.

1. Run full test suite
2. Type check
3. Build
4. Final verification

---

## Loss function
`L = (tokens × attempts) / units_landed_green`
- Target: NURBS kernel (1) + Three.js viewport (1) + Blender MCP client (1) + app integration (1) + polish (1) = 5 units
- Minimize attempts by reading specs until implementation is obvious (done)
- Filter all command output, verify cheap first

## NOT PROVEN
- Visual quality of the 3D viewport (user judges)
- Blender MCP live connection (requires running Blender instance)
- Network boundary of the MCP bridge
