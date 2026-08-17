# AGENTS.md — Valoric Svelte

## Working Style

**Use git often.** Commit after every meaningful change — a small fix, a new component, a config tweak. One change, one commit. Don't let the tree stay dirty.

```bash
# After every meaningful change:
git add <files>
git commit -m "<type>: <what changed>"
```

Atomic commits make it easy to:
- Undo a single change without losing others
- See the history of what was built and why
- Pick up where another session left off

**Commit granularity examples:**
- `fix: exclude references/oss from Vite scan`
- `feat: add pricing page component`
- `chore: create AGENTS.md and CLAUDE.md`
- `refactor: extract asset-graph types from b2b-saas.md`

## Product Direction

**Valoric** is a local-first, real-time, multiplayer B2B design/codegen tool. It's the collaborative engine that lets teams work on the same document simultaneously, with or without internet, at 1000x performance.

### Competition

| Competitor | What it does | Why it matters |
|------------|--------------|----------------|
| **Plasmic** | Visual builder for React/Next.js. Generates real code, integrates with existing codebases, component variants/slots. | The closest competitor to valoric's core value prop. Proves the market. |
| **Quant UX** | Open-source UX prototyping + usability testing. Heatmaps, A/B testing, screen recordings, Docker deploy. | Validates open-source + managed hosting business model. |
| **paper.design** | Figma's collaborative canvas + AI/asset tooling + B2B managed hosting. | The funding competitor (original reference). |
| **tldraw** | Infinite canvas engine + reactive state model. | The canvas primitive — we steal its binding and camera math. |
| **Figma** | Collaborative design tool. | The design surface benchmark. |

Plasmic is the most dangerous: it already does "visual builder that generates real code" and has product-market fit. Our differentiation is local-first + real-time multiplayer + IR-based architecture + multi-target emit.

### The Core Architecture

```
Local-first      → Document lives on disk. Offline is the default path.
Real-time        → Simultaneous editing via CRDTs. No server round-trip for convergence.
Multiplayer      → Presence, cursors, permissions, team workspaces.
1000x Performance → The architecture scales to thousands of nodes, hundreds of collaborators.
B2B              → Multi-tenant, seats, billing, managed hosting, SSO.
```

### What "1000x" Means

The architecture must handle:
- 1000+ nodes in a single document
- 100+ simultaneous collaborators
- 1000+ operations per second
- Sub-50ms local response time
- Convergence in <100ms after reconnection

This is not a "we'll optimize later" requirement. The architecture is the product. If the architecture can't 1000x, the product fails.

## The Reference Patterns

The product is built around `references/patterns/`:

| Pattern | What it gives us |
|---------|------------------|
| `b2b-saas.md` | Business model: Free → Pro → Business → Managed. MicroConf principles. |
| `asset-graph.md` | Data core: Organization → Project → Graph → Output. Status workflow. |
| `canvas-engine.md` | Node-graph editor: pan/zoom, flat id-map, edges, auto-layout. |
| `ir-and-codegen.md` | IR is the moat: parse → ir → fold → emit. CRDTs operate on the IR. |

**The references are the spec.** Build the GUI around them.

## Local-First Architecture (Law)

1. **The document lives on disk.** Server is a relay/cache, never the source of truth.
2. **All mutation is append-only event log.** State = `fold(events)`. Pure, deterministic, replayable.
3. **Concurrent edits converge without server round-trip.** Proved by property test: `replay(shuffle(events)) == replay(events)`.
4. **Undo is a first-class read of the log.** Not a stack bolted onto a mutable store.
5. **Offline is the default path.** If a feature only works online, it's a server feature behind a named seam.

## Build Principles (Lean Startup / Levelsio / MicroConf)

1. **Niche down.** Build for *small product teams who generate Svelte/HTML marketing pages from a node graph and need them approved and hosted under their own domain.*
2. **Charge from day one.** Free tier is a trial. Pro is live on day one.
3. **Audience-first.** Build for 50 orgs at $79/seat, not 50,000 individuals at $5.
4. **Sell the business tier first, build managed on demand.** Don't build VPC deploy until a customer asks.
5. **Support = product.** In managed hosting, response time *is* the feature.

## What We're NOT Building (Right Now)

- The geometry/NURBS kernel (prior agent's side quest)
- C++ rewrite
- Slint GUI
- Blender MCP integration
- Full CRDT implementation (start with a simple event log, add CRDTs when needed)

Focus: **The local-first, multiplayer B2B GUI in Svelte.**

## Spec Format

Specs in `specs/` are **fission-ai specs** — not OpenSpec, not RFCs. Each spec is a standalone decision document with Status, Context, Decision, and Implications. They are the authoritative product/architecture reference. When a spec says ACTIVE, it is the current directive.

## Verification

- `npm run dev` — visual preview
- `npm run verify` — full gate (svelte-check + tsc + vitest + build)
- `npx vitest run` — fast unit tests
