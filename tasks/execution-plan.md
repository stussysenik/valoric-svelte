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

## Phase 2: Three.js Viewport
**Falsifier:** `ThreeViewport.svelte` renders a NURBS surface mesh in-browser without console errors.

1. Add `three` + `@types/three` dependency
2. Create `src/lib/geometry/three-bridge.ts` — TriangleMesh → BufferGeometry
3. Create `src/lib/components/ThreeViewport.svelte` — scene, camera, renderer, orbit controls
4. Wire into App as a tiled preview

## Phase 3: Blender MCP Client
**Falsifier:** `tests/blender-mcp.test.ts` — client constructs valid JSON-RPC messages, parses tool responses.

1. Create `src/lib/mcp/blender.ts` — MCP JSON-RPC client (WebSocket)
2. Create `tests/blender-mcp.test.ts` — protocol correctness
3. Wire a "Send to Blender" button in the UI

## Phase 4: NURBS Template + App Integration
**Falsifier:** App builds without errors, NURBS surface renders in ThreeViewport, prompt → IR → 3D preview works.

1. Create `src/lib/templates/nurbs-surface.ts` — a NURBS surface IR document
2. Wire into PromptPanel (new keyword: "nurbs", "surface", "3d")
3. Add "3D Preview" toggle to Canvas (toggles between tree and ThreeViewport)
4. Verify full app: `pnpm check` + `pnpm build` green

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
