# Pattern: Geometry Kernel & 3D Web Emit

**The invention thinking** behind the curve math that underlies HCI/GUI, and how it
becomes a Valoric emit target (Three.js + Blender MCP on the web). This is the
"detailness spectrum" — from a single lerp to a precision NURBS surface — and how
the IR represents each level as a derived output.

## The detailness spectrum (one invention, three levels)

All three are the same idea — interpolate between control points — with
increasing expressive power:

| Level | Math | What it expresses | HCI handle | IR analog |
|-------|------|-------------------|------------|-----------|
| **Lerp** | `p = a + t(b-a)`, t∈[0,1] | A line; constant-velocity motion | one slider (t) | a `TInt`/`TStr` cell animated over the `clock` cell |
| **Bézier** | de Casteljau = recursive lerp; cubic = 4 control points | 2D easing paths, CSS `cubic-bezier(x1,y1,x2,y2)` | 2 handles (P1, P2) on a segment | a path node with a `degree:3` cell + 4 control-point cells |
| **NURBS** | Non-Uniform Rational B-Spline: weighted control points + knot vector + degree | Precision surfaces (CAD, fonts, car bodies) | a sparse set of weighted draggable handles | a surface node with `degree`, `knots[]`, and weighted control-point cells |

**The key invention insight:** Bézier curves (Renault, de Casteljau ~1959) separated
*shape* from *parameterization* via control points you drag directly. NURBS (Boeing/
SDRC ~1980s) added *weights* (rational) and a *non-uniform knot vector* so a single
surface could contain both analytic (circle, plane) and free-form patches. For HCI,
the lesson is: **the user manipulates sparse handles; the dense curve/surface is
always a derived fold.** That's exactly valoric's `state = fold(ledger)` — geometry
is a fold over control-point cells.

## What this means for the IR

The IR already emits the *behavioral* fold (eval). Geometry is a second fold over
the same cells:

```
control-point cells (position + weight) ──► NURBS fold ──► dense point mesh
        ▲                                            │
        │ drag (direct manipulation)                 ▼
        └──────────────────────────────  Three.js BufferGeometry (web emit)
```

- **Lerp** needs no new IR machinery — the `clock` cell + an edge already animate a
  value. (Existing: `eval.dart`.)
- **Bézier** adds a `path` node kind whose `from` expression samples a cubic
  Bézier from 4 control cells. CSS easing is a 1D special case.
- **NURBS** adds a `surface` node kind with `degree`, `knots[]`, and weighted
  control points. The fold evaluates the basis functions (Cox–de Boor) to emit a
  triangle mesh. This is the precision tier — the one Blender authors and Valoric
  emits.

**Progressive disclosure in the UI:** the user sees handles (sparse). The IR
stores handles (sparse). The emit target chooses the density: SVG gets a few
cubic path segments; Three.js gets a tessellated mesh; PNG gets a raster of the
mesh. Same IR, three detailness levels.

## The 3D web emit pipeline: Blender → MCP → IR → Three.js

The near-term target the user named:

```
Blender (authoring surface)
   │  MCP = the control channel (model context protocol — structured I/O
   │        between an LLM/tool and a host app). Blender exposes geometry,
   │        materials, scene graph over MCP.
   ▼
 IR (the interchange — platform-agnostic node graph)
   │  node kinds: mesh, material, light, camera, transform.
   │  styles carry PBR material params; layout carries the scene transform.
   ▼
 Three.js (web runtime emit target)
   │  IR mesh → BufferGeometry
   │  IR material → MeshStandardMaterial (PBR)
   │  IR light/camera → Three.js lights/camera
   │  eval fold → render loop (requestAnimationFrame = the `clock` cell)
   ▼
 browser
```

**Why MCP, not a file export.** A `.glb`/`.glTF` is a *snapshot* — import once,
then it's frozen. MCP is a *live channel*: the LLM can say "make the logo 20% larger,
re-run the fold, re-emit" and the round-trip is a single tool call. Valoric's
generator seam already does this for UI (prompt → IR diff → re-emit). The 3D path
is the same seam, with Blender as the authoring front-end and Three.js as the
runtime back-end. MCP is just the wire.

## Where it plugs in today

- `ProjectOutput.emitTarget` (`saas/models.dart`) already enumerates targets — add
  `'three'` (Three.js scene) and `'glb'` (glTF binary, Blender's native). The
  approval chain (draft→review→approved→shipped) applies to 3D outputs exactly as
  to pages.
- The `canvas-engine.md` node-graph IR is the same shape as a Three.js scene graph
  (nodes + transforms + materials). The canvas is *one renderer* of the IR; the
  Three.js viewport is another, tiled beside it (the existing tiled-preview idea).
- **NURBS fold** is the first new kernel work: a `surface` node kind + a
  `nurbs.eval` fold step in `eval.dart`, emitting a point mesh. Blender is the
  authoring surface for these; Valoric doesn't need its own NURBS editor — MCP
  round-trips to Blender for authoring, Valoric owns the web emit.

## The funding angle

paper.design stops at 2D design output. The geometry kernel + 3D web emit is the
next wedge: "generate a deployable 3D product experience, not just a mockup."
Same B2B motion (managed hosting, seats, audit log), one step deeper — exactly the
"depth of codegen" differentiation the paper.design recon names.
