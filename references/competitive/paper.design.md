# paper.design — The Funding Competitor

**URL:** https://paper.design
**Class:** Collaborative design canvas + AI layer + B2B managed hosting.
**Why it matters:** This is the company we compete with for funding. The whole
recon bench exists to find the seams they left open.

## What it is (observable surface)

A browser-based collaborative design tool positioned as a Figma alternative with
a heavier AI/asset-generation layer and a China-market B2B motion. Real-time
multiplayer cursors, component libraries, design-system token management, and a
prompt-to-design generative surface. Revenue is split between seats and managed
hosting / on-prem for enterprise.

## Inferred data model

```
Workspace
  └─ Project
       ├─ Document (the canvas, versioned)
       │    ├─ Frame / Artboard
       │    │    └─ Node (text, shape, image, component-instance)
       │    │         ├─ fill[], stroke[], effect[]
       │    │         ├─ layout (flex/grid constraints)
       │    │         └─ componentRef? → Component.id
       │    ├─ Component (reusable master)
       │    ├─ Token[] (color/typo/space design tokens)
       │    └─ Comment[] (anchored to nodes)
       └─ Asset[] (images, generated outputs)
```

Key insight: **the canvas is a tree of nodes with a styling + layout contract,
and components are just node-subtrees with a binding layer.** That's the same IR
valoric already emits (`ir.ts` → `fold.ts` → `emit.ts`). paper.design's moat is
the *collaboration* and *generation* layers, not the node model.

## UX paradigm

1. **Infinite canvas, frame-scoped.** Like Figma/Penpot. tldraw nails this.
2. **Real-time multiplayer.** Cursors, presence, conflict resolution → CRDT.
   Zed + onlook show how.
3. **Token-driven design system.** A flat token table referenced by nodes.
4. **Prompt → node subtree.** AI generation produces a node tree, dropped onto
   the canvas. **This is exactly valoric's core loop** (PromptPanel → IR →
   Canvas), except valoric emits *product code*, not just design nodes. That's
   the differentiation: we go one step further down the stack.
5. **B2B managed hosting.** On-prem / VPC deploy, SCIM, audit logs, seat
   billing.

## OSS primitives it's assembled from (inferred)

| Concern | Primitive |
|---------|-----------|
| Canvas engine | tldraw / Excalidraw model (infinite canvas, camera, shapes) |
| Real-time collab | CRDT (Yjs / Automerge — see zed's collab) |
| Vector editing | SVG/resvg rendering, bezier geometry |
| Component binding | reactive store model (Svelte stores are a fine analog) |
| AI generation | LLM → structured node JSON (valoric's IR is the cleaner version) |
| Managed hosting | containers + Postgres + object storage + seat gating |

## The seam we exploit

paper.design stops at *design output*. valoric's IR turns the same graph into
**running product code** (Svelte components, templates, pricing pages — see
`src/lib/templates/`). We compete on **depth of codegen**, not canvas fidelity.
Their B2B motion is seats+hosting; ours is the same, but the value prop is
"generate a deployable product, not just a mockup."

## Funding-relevant takeaways

- Lead with **B2B managed hosting + AI codegen** as the wedge, not "another
  Figma."
- Free tier = try the codegen on a single project. Paid = managed hosting,
  seats, team component libraries, audit logs.
- The competitor's weakness: design tools that don't produce runnable code. We
  own that gap.
