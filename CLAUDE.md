# CLAUDE.md — Valoric Svelte

## Project Context

**Valoric Svelte** is the web seam for valoric — a local-first, real-time, multiplayer B2B design/codegen tool. This is a Svelte 5 app with Vite, UnoCSS, and Tachyons.

The product is NOT just a GUI for a SaaS landing page. It's the **collaborative engine** that lets teams work on the same document simultaneously, with or without internet, at 1000x performance.

## The Architecture

```
Document (IR — typed node graph)
   │
   ├─ Event Log (append-only, local-first)
   │    └─ State = fold(events) — pure, deterministic, replayable
   │
   ├─ CRDT Layer (real-time multiplayer convergence)
   │    └─ Concurrent edits converge without server round-trip
   │
   ├─ Emit Layer (render IR → target)
   │    ├─ Svelte component (live preview)
   │    ├─ HTML/CSS (share/export)
   │    ├─ SVG (asset export)
   │    └─ PNG/PDF (design handoff)
   │
   └─ Sync Layer (multiplayer + persistence)
        ├─ Local: IndexedDB / OPFS
        └─ Remote: WebSocket relay (server is cache, never source of truth)
```

## Language & Stack

| Layer | Technology |
|-------|-----------|
| UI | Svelte 5 + Vite + UnoCSS + Tachyons |
| State | Svelte 5 runes + custom stores |
| Core | TypeScript (strict, no `any`, no `as` outside parsers) |
| Tests | Vitest (unit + property tests) |
| Build | Vite |

## The Reference Patterns

The product spec lives in `references/patterns/`. Read these before building anything:

| Pattern | Key Insight |
|---------|-------------|
| `b2b-saas.md` | Pricing tiers, MicroConf principles, managed hosting wedge |
| `asset-graph.md` | Data core: Org → Project → Graph → Output, status workflow |
| `canvas-engine.md` | Node-graph editor: pan/zoom, flat id-map, edges, auto-layout |
| `ir-and-codegen.md` | IR is the moat: parse → ir → fold → emit. CRDTs operate on the IR. |

## Competitors

| Competitor | What it does | Why it matters |
|------------|--------------|----------------|
| **Plasmic** | Visual builder for React/Next.js. Generates real code, integrates with existing codebases. | The closest competitor. Proves the market. We differentiate on local-first + multiplayer + multi-target emit. |
| **Quant UX** | Open-source UX prototyping + usability testing. Self-hostable, design systems. | Validates open-source + managed hosting model. |
| **paper.design** | Figma + AI/asset tooling + B2B managed hosting. | The funding competitor. |

Plasmic is the design surface benchmark — our GUI needs its level of polish. Quant UX proves open-source UX tools can be businesses. paper.design is what we're competing with for funding.

## Working Conventions

1. **Commit often.** One change, one commit. Atomic diffs.
2. **Read references first.** The patterns are the spec.
3. **Local-first is law.** Document on disk, offline by default, append-only log.
4. **1000x is the architecture.** Not a feature, not a benchmark — the design constraint.
5. **Strict TypeScript.** No `any`, no `as` outside parsers.
6. **Surgical edits.** Touch only what the task names. Match existing style.
7. **Verify with evidence.** Run the gate, read the output, print `NOT PROVEN` for what you didn't test.

## What We're NOT Building (Right Now)

- Geometry/NURBS kernel (prior agent's side quest — ignore EXECUTION-PLAN.md)
- C++ rewrite
- Slint GUI
- Blender MCP integration
- Full CRDT implementation (start with simple event log, add CRDTs when needed)

## Refusal Boundaries

- Don't build features that only work online (local-first law)
- Don't add dependencies without a named benefit (every dependency is a decision)
- Don't copy code from `references/oss/` (it's read-only recon)
- Don't claim 1000x performance without evidence (property tests required)

## Verification

```bash
npm run dev       # visual preview
npm run verify    # full gate (svelte-check + tsc + vitest + build)
npx vitest run    # fast unit tests
```
