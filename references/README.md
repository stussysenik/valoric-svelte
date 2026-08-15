# References — Read-Only Competitive & Primitive Library

This folder is the recon bench for **valoric**. Every proprietary tool here is an
assembly of open-source primitives plus a product/B2B layer. The job of this
folder is to (1) clone the primitives so we can read the actual engineering
decisions, and (2) reverse-engineer each closed-source competitor into its data
model + UX paradigm + the OSS pieces it's built from — so we can reassemble a
better one in Svelte.

## How to read this folder

```
references/
├── README.md                  ← you are here
├── oss/                       ← shallow-cloned open-source primitives (READ ONLY)
│   ├── onlook/                browser-based visual editor, AI-assisted codegen
│   ├── zed/                   GPUI editor engine, tree-sitter, CRDT collab
│   ├── penpot/                open-source Figma equivalent (design tool)
│   ├── tldraw/                infinite canvas engine + reactive state model
│   ├── motion/                Motion One — declarative animation primitives
│   ├── gsap/                  tween/timeline animation engine
│   ├── excalidraw/            hand-drawn style canvas + export pipeline
│   └── drawio/                graph/diagram engine (mxGraph)
├── competitive/               ← recon docs for competitors
│   ├── onlook.md              (also OSS — here for its product motion)
│   ├── penpot.md
│   ├── eagle.md               asset manager
│   ├── cosmos.md              visual inspiration engine
│   ├── arena.md               networked asset blocks / collections
│   ├── letterboxd.md          social catalog + list/review model
│   ├── goodreads.md           catalog + review + recommendation
│   ├── boxy-svg.md            SVG editor
│   ├── godsvg.md              SVG editor (newer)
│   ├── svgrepo.md             SVG asset platform/viewer
│   ├── svgviewer.dev.md       SVG viewer
│   ├── paper.design.md        Figma + AI/asset tooling + B2B managed hosting
│   ├── plasmic.md             visual builder for React, generates real code
│   └── quant-ux.md            open-source UX prototyping + usability testing
└── patterns/                  ← cross-cutting abstractions we extract
    ├── canvas-engine.md       what tldraw/excalidraw/penpot share
    ├── ir-and-codegen.md      intermediate representation → emit (valoric's core)
    ├── asset-graph.md         how Eagle/cosmos/arena model assets
    ├── collab-model.md        CRDT/OT, presence, permissions (zed/onlook)
    ├── animation-engine.md    tween/timeline abstraction (motion/gsap)
    └── b2b-saas.md            multi-tenant, managed hosting, seat billing
```

## The thesis

**paper.design** (our funding competitor) = Figma's collaborative canvas + a
layer of AI/asset tooling + B2B managed hosting. **Plasmic** proves the market
for "visual builder that generates real code" and is the closest competitor.
**Quant UX** validates the open-source + managed hosting business model.

To out-build them we don't copy their surface — we take the *better*
primitives (tldraw's canvas model, zed's CRDT collab, motion's animation graph)
and compose them around valoric's real moat: a typed **intermediate
representation** that turns a node graph into generated product code, with
local-first architecture, real-time multiplayer, and B2B managed hosting as the
business model.

## Rules

- `oss/` is **read-only**. Never commit into it. Re-clone to refresh.
- `competitive/` and `patterns/` are ours — edit freely.
- Every recon doc names the OSS primitives it infers. If we can't name one, the
  analysis is incomplete.
