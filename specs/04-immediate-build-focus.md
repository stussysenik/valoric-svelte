# Spec 04: Immediate Build Focus

**Status:** ACTIVE
**Created:** 2026-08-17

## Context

The microkernel is solid (Spec 01). The bets are clear (Spec 02). The business model is set (Spec 03). But the execution plan drifted into side quests (geometry, 3D, C++, Slint, Blender MCP) — all explicitly listed under "What We're NOT Building Right Now" in AGENTS.md.

This spec locks in what we build NOW.

## What We're NOT Building (Deferred Indefinitely)

| Item | Status | Why deferred |
|------|--------|-------------|
| Geometry/NURBS kernel productization | Code exists, not the product | AGENTS.md: prior agent's side quest |
| Three.js viewport productization | Code exists, not the product | Not the B2B wedge |
| Blender MCP integration | Code exists, not the product | Not the B2B wedge |
| C++ rewrite | Code exists, not the product | AGENTS.md: explicitly NOT building |
| Slint GUI | Files created, not buildable | AGENTS.md: explicitly NOT building |
| WASM build | Documented, not built | Deferred |

These are not bad code. They're just not what we're building right now. They can be revisited when the B2B surface is live and a customer asks for them.

## What We're Building NOW

### The B2B GUI in Svelte

The product is a web app where:
1. An **org admin** creates an organization, invites members, sets seats
2. A **project manager** creates a project, opens the node-graph editor
3. A **designer** builds a page from nodes (or prompts the AI generator)
4. A **reviewer** approves the output (draft → review → approved → shipped)
5. The **org admin** hosts the approved page under their own domain

### Immediate Next Features

| Feature | Why now | Spec |
|---------|---------|------|
| Org management (create, invite, seats) | B2B foundation | Spec 02, 03 |
| Project management (create, list, archive) | Asset graph foundation | Spec 02 |
| Node-graph editor (the canvas) | Core interaction | Spec 01, canvas-engine.md |
| AI generator seam (prompt → IR diff) | Differentiation vs Figma | ir-and-codegen.md |
| Approval workflow (status chain) | Business tier justification | asset-graph.md |
| Live preview (IR → rendered page) | The "wow" factor | ir-and-codegen.md |
| Stripe integration (seats, billing) | Charge from day one | Spec 03 |
| Audit log (who did what) | Enterprise requirement | asset-graph.md |

### The Asset Graph (Data Core)

```
Organization (tenant)
  ├─ Project[]
  │    ├─ Graph (IR document)
  │    │    └─ Node[] (typed)
  │    └─ Output[] (emitted assets)
  │         ├─ status: draft | review | approved | shipped
  │         └─ feedback[]
  ├─ Library[] (cross-project collections)
  ├─ Member[] (seats: owner | admin | editor | viewer)
  └─ Domain / hosting config
```

### The Node-Graph Editor

The canvas is ONE renderer of the IR. It needs:
- Pan/zoom camera (steal tldraw's math)
- Nodes as typed shapes (IR NodeKind → GraphNode)
- Edges that re-route (steal tldraw's binding algorithm)
- Auto-layout (BFS-based, like the existing `autoLayout()`)
- Live preview pane (tiled beside the canvas, eval-ing the IR)

## The Loss Function

`L = (tokens × attempts) / units_landed_green`

Target: B2B surface (org + project + editor + approval + billing) = 5 units.

## Decision

We build the B2B GUI in Svelte NOW. We defer all side quests. We ship the asset-graph data core, the node-graph editor, the approval workflow, and Stripe billing.

## Implications

- Every feature must serve one of the four bets (Spec 02).
- The IR is the source of truth; the GUI is a projection.
- We ship in atomic commits (one change, one commit).
- We verify with `npm run verify` (svelte-check + tsc + vitest + build).
