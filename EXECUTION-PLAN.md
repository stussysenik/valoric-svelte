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

## Execution Status

- **Phase 1: Geometry Kernel (vanilla TS)** — ✅ COMPLETE
  - `src/lib/geometry/` — lerp, bezier, nurbs, mesh, types, index
  - `src/lib/geometry/geometry.test.ts` — 40 tests pass
  - Extended IR with TFloat, VFloat, NPath, NSurface
  - Updated parse.ts, emit.ts, serialize.ts, eval.ts, fold.ts

- **Phase 2: Three.js Emit Target** — ✅ COMPLETE
  - `src/lib/three/scene.ts` — SceneGraph types
  - `src/lib/three/emit.ts` — IR + geometry → SceneGraph
  - `src/lib/three/render.ts` — Three.js renderer bridge
  - `src/lib/three/three.test.ts` — 6 tests pass

- **Phase 3: Blender MCP Integration** — ✅ COMPLETE
  - `src/lib/mcp/client.ts` — MCP protocol client
  - `src/lib/mcp/blender.ts` — Blender MCP tools wrapper
  - `src/lib/mcp/mcp.test.ts` — 11 tests pass

- **Phase 4: Svelte Application Integration** — ✅ COMPLETE
  - `src/lib/components/ThreeViewport.svelte` — 3D viewport component
  - `src/lib/components/BlenderPanel.svelte` — Blender connection panel
  - `src/lib/templates/surface.ts` — NURBS surface template
  - Updated App.svelte with 3D mode toggle and Blender panel
  - Updated Toolbar.svelte with 3D toggle and Surface button
  - Updated mode.ts with '3d' view mode

- **Phase 5: C++ Geometry Kernel** — ✅ COMPLETE
  - `include/valoric/geometry.hpp` — Vec3, ControlPoint, Mesh, NURBS evaluator
  - `tests/test_geometry.cpp` — 11 tests pass
  - Updated CMakeLists.txt with test_geometry target

- **Phase 6: Slint GUI (C++ desktop + WASM)** — ✅ FILES CREATED (needs Slint to build)
  - `ui/app.slint` — Slint declarative UI
  - `src/shell_slint.cpp` — C++ main with Slint integration
  - Updated CMakeLists.txt with conditional Slint target
  - Note: Slint not installed; code ready to build when Slint is available

- **Phase 7: WASM Build** — 📋 DOCUMENTED (needs Emscripten)
  - Emscripten build target documented in CMakeLists.txt
  - Note: Emscripten not installed; code ready to build when available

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
