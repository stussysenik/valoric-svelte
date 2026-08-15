# SVG Tools — Boxy SVG, GodSVG, SVGRepo, SVGViewer

These four form a **stack**, not a set of competitors. Recon them together.

| Tool | URL | Class |
|------|-----|-------|
| Boxy SVG | https://boxy-svg.com | Full SVG *editor* (desktop+web) |
| GodSVG | https://godsvg.com | Newer, cleaner SVG *editor*, web |
| SVGRepo | https://www.svgrepo.com | SVG *library/platform* (300k+ vectors) |
| SVGViewer | https://www.svgviewer.dev | SVG *viewer/optimizer* (open source) |

## The stack, bottom to top

1. **Rendering primitive** — parse + rasterize SVG. OSS: `resvg` (Rust,
   SVG-native), `librsvg`, `Skia` (via Flutter). This is the substrate.
2. **Editor** — manipulate the SVG DOM/node tree with handles, tools, panels.
   Boxy SVG and GodSVG live here. It's a node-graph editor over an XML DOM.
3. **Library** — store, tag, search, serve SVGs at scale. SVGRepo. Asset-graph
   + CDN + (license) attribution engine.
4. **Viewer/optimizer** — preview, clean, minify, convert. SVGViewer. Parsing +
   SVGO-style optimization + sandboxed preview.

## Inferred data model (the editor, which is the hard part)

```
SvgDocument
  ├─ defs (gradients, filters, symbols, reusable)
  └─ node tree (the "infinity" of SVG elements)
       ├─ <rect|circle|ellipse|line|poly*|path>
       │    ├─ geometry (path data d=, coords)
       │    ├─ presentation attrs (fill, stroke, opacity…)
       │    ├─ transform (matrix)
       │    └─ style (class ↔ stylesheet, or inline)
       ├─ <text>, <image>, <use>, <g>, <mask>, <clipPath>
       └─ animation (SMIL / CSS / JS)

Editor state (overlay, not in SVG):
  ├─ selection: nodeId[]
  ├─ tool: select | path | shape | text | …
  ├─ viewport: {zoom, pan}
  ├─ undo stack
  └─ export config (target size, precision, font handling)
```

The editor is **a node-graph editor over an XML tree with a geometry +
presentation split**. That's the same shape as valoric's IR (`ir.ts`):
a typed node tree + a styling/emit layer. valoric emits *components*; an SVG
editor emits *SVG XML*. Same abstraction, different emit target.

## UX paradigm

1. **Tool palette + canvas + inspector.** The holy trinity of vector editors.
2. **Direct manipulation** — drag handles, not numeric entry (numeric entry in
   the inspector for precision).
3. **Path editing** is the hard UX: bezier handles, node add/delete, cusp/smooth.
4. **Export pipeline** — the real product: SVG → PNG/PDF/ICO at any size, with
   font subsetting and precision control.
5. **Library panel** (GodSVG/Boxy) — drag from a built-in set of shapes/icons.

## OSS primitives they're assembled from

| Concern | Primitive |
|---------|-----------|
| SVG parsing | resvg / svgdom / snap.svg |
| Path geometry | bezier-js / paper.js / flatten-js |
| Optimization | SVGO |
| Rasterization | resvg / Skia / Cairo |
| Editor canvas | tldraw-style camera + node model |

## Relevance to valoric

Two links. (1) **valoric's IR → SVG emit** is a first-class output target — a
generated marketing page should be exportable as optimized SVG/PNG (that's the
"export pipeline" these tools own). (2) **SVGRepo's library model** is the
asset-graph B2B play: a team's generated SVGs/icons, tagged and served, with
license/attribution tracking. The editor itself (Boxy/GodSVG) is *not* what we
build — that's a commodity. We build the **codegen → asset → library → export**
chain that sits *above* it.
