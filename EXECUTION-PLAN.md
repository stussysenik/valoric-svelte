# Execution Plan — Geometry Kernel + 3D Web Emit + C++/Slint

**Created:** 2026-08-15
**Source:** `~/Desktop/valoric-svelte/references/patterns/geometry-and-3d-emit.md`
**Operate from:** `~/Desktop/valoric-svelte/references/`

## The Invention Thinking (the core insight)

All three levels are the same idea — interpolate between control points — with increasing expressive power:

| Level | Math | HCI Handle | IR Analog |
|-------|------|------------|-----------|
| **Lerp** | `p = a + t(b-a)` | one slider (t) | clock cell animates a value |
| **Bézier** | de Casteljau = recursive lerp | 2 handles (P1, P2) | `path` node, degree:3, 4 control points |
| **NURBS** | Cox-de Boor basis + weights + knots | sparse weighted handles | `surface` node, degree, knots[], weighted points |

**The HCI invention (Shneiderman 1983):** the user manipulates sparse handles; the dense curve/surface is *always a derived fold*. That's valoric's `state = fold(ledger)` — geometry is a fold over control-point cells. NURBS control points are "connected directly or as if by a rubber band" = direct manipulation handles.

**The 3D web pipeline:** Blender (author) → MCP (live channel) → IR (interchange) → Three.js (web runtime).

## The Plan

### Phase 1: Geometry Kernel (vanilla TS)
- `src/lib/geometry/types.ts` — shared types (Vec3, ControlPoint, Mesh)
- `src/lib/geometry/lerp.ts` — linear interpolation (the base case)
- `src/lib/geometry/bezier.ts` — Bézier curves via de Casteljau (recursive lerp)
- `src/lib/geometry/nurbs.ts` — NURBS curves + surfaces via Cox-de Boor
- `src/lib/geometry/mesh.ts` — tessellate NURBS → triangle mesh
- `src/lib/geometry/index.ts` — public API
- Tests: property tests (reproducibility), unit tests (known values)
- Extend IR: add `NPath` (Bézier) and `NSurface` (NURBS) node kinds
- Extend emit: geometry fold step

### Phase 2: Three.js Emit Target
- `src/lib/three/emit.ts` — IR + geometry → Three.js scene
- BufferGeometry from mesh
- MeshStandardMaterial from IR PBR params
- Render loop (requestAnimationFrame = clock cell)
- Tests: scene graph structure, determinism

### Phase 3: Blender MCP Integration
- `src/lib/mcp/client.ts` — MCP protocol client (TypeScript)
- `src/lib/mcp/blender.ts` — Blender MCP tools wrapper
- Import: Blender scene → IR mesh/surface nodes
- Export: IR → Blender Python script
- Tests: mock MCP server, round-trip

### Phase 4: Svelte Application Integration
- Extend Canvas.svelte: node-graph editor for 3D
- Add 3D preview pane (Three.js viewport, tiled beside canvas)
- PromptPanel: "generate a 3D product viewer" → IR + geometry
- Blender MCP connection panel in Toolbar
- Wire geometry kernel into existing IR pipeline

### Phase 5: C++ Geometry Kernel
- Port geometry types + NURBS eval to C++20
- `include/valoric/geometry.hpp` — Vec3, ControlPoint, NURBS evaluator
- `include/valoric/mesh.hpp` — tessellation
- Tests: `tests/test_geometry.cpp`

### Phase 6: Slint GUI (C++ desktop + WASM)
- `src/shell_slint.cpp` — Slint application entry
- `ui/app.slint` — declarative UI (canvas + property panel + 3D viewport)
- `CMakeLists.txt` — Slint dependency + WASM build target
- Slint canvas renders the IR node graph
- Property panel edits geometry params
- 3D viewport via Slint's OpenGL integration or embedded Three.js

### Phase 7: WASM Build
- Emscripten build target in CMake
- Compile C++ geometry kernel + Slint UI to WebAssembly
- Serve as web target alongside Svelte app
- Shared geometry core between TS and C++ via identical eval logic

## Verification Strategy
- Phase 1-3: Vitest tests (run with `vitest run`)
- Phase 4: Manual verification + Playwright (if time)
- Phase 5: CTest (run with `cd build && ctest`)
- Phase 6-7: Build verification (cmake --build)
- Cumulative: `./verify.sh` (pnpm check + tests)

## Current State Assessment

**Exists and works:**
- Core IR pipeline: parse → ir → fold → emit → serialize (all tested)
- Svelte app: Canvas, PromptPanel, Toolbar, templates (counter, todo, pricing, landing)
- AI seam: mock generator + Cerebras generator + factory
- C++ kernel: IR + scale + evaluator + shell (all compile + test)
- References: full competitive analysis + pattern docs

**Missing (what we build):**
- Geometry types and math (lerp, bezier, nurbs)
- NURBS/geometry node kinds in the IR
- Three.js emit target
- Blender MCP client
- 3D node-graph editor in the Svelte app
- C++ geometry kernel
- Slint GUI for C++ app
- WASM build target
