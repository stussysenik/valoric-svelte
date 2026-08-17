# Spec 02: Product Bets

**Status:** ACTIVE
**Source:** `references/patterns/b2b-saas.md`, `references/patterns/asset-graph.md`, `references/README.md`

## Context

Valoric is a local-first, real-time, multiplayer B2B design/codegen tool. The microkernel (Spec 01) is the engine. These are the bets that tell us what car to build around it.

## The Four Bets

### Bet 1: IR as Moat

**What:** A typed, platform-agnostic intermediate representation that turns node graphs into product code.

**Why it matters:**
- Figma outputs pictures. Plasmic outputs React. Valoric outputs Svelte/HTML/SVG/PNG from the same IR.
- The IR is small, serializable, and diffable — what makes real-time multiplayer possible.
- Every competitor either lacks this or buries it. It's the architectural differentiation.

**Falsifier:** Can we add a new emit target (e.g., SVG) by writing one new function over the existing IR, without touching the kernel? If yes, the bet holds.

### Bet 2: Local-First Architecture

**What:** The document lives on disk. Offline is the default path. Server is a relay/cache, never the source of truth.

**Why it matters:**
- Enterprise customers won't put generated product code on a shared cloud without a VPC option.
- Local-first + CRDTs = real-time multiplayer without server round-trip for convergence.
- Undo is a first-class read of the event log, not a stack bolted onto a mutable store.

**The five laws:**
1. Document on disk
2. All mutation = append-only event log; state = fold(events)
3. Concurrent edits converge without server round-trip
4. Undo = read of the log
5. Offline = default path; if a feature only works online, it's behind a named seam

**Falsifier:** Can two users edit the same document offline, reconnect, and converge to identical state? If yes, the bet holds.

### Bet 3: B2B Managed Hosting

**What:** Free-to-try → paid team managed hosting (seats + VPC + approval workflow + SSO).

**Pricing ladder:**

| Tier | Price | What it is |
|------|-------|-----------|
| Free | $0 | 1 project, single user, public cloud, community support |
| Pro | ~$29/seat/mo | Unlimited projects, team libraries, private projects, version history |
| Business | ~$79/seat/mo | Approval workflow, shared component libraries, audit log, priority support |
| Managed | custom ($1k+/mo floor) | Self-hosted/VPC, SCIM/SAML SSO, dedicated instance, SLA, custom emit targets |

**Anchoring:** Managed makes Business look reasonable; Business makes Pro look essential; Pro makes Free feel like a real trial.

**Falsifier:** Will a small product team pay $79/seat/mo for approval workflow + managed hosting? If yes, the bet holds.

### Bet 4: Niche Focus

**What:** Small product teams who generate Svelte/HTML marketing pages from a node graph and need them approved and hosted under their own domain.

**Why it matters:**
- This is a sentence you can sell to.
- Not "every designer" — a specific audience with a specific workflow.
- The asset graph (Organization → Project → Graph → Output) maps to their mental model.

**Falsifier:** Can we describe our ideal customer in one sentence? If yes, the bet holds.

## What We're NOT Betting On (Right Now)

- Geometry/NURBS kernel (prior agent's side quest — code exists but is not the product)
- C++ rewrite (deferred indefinitely)
- Slint GUI (deferred indefinitely)
- Blender MCP integration (interesting but not the B2B wedge)
- Full CRDT implementation (start with event log, add CRDTs when needed)

## Decision

The four bets are: IR as moat, local-first, B2B managed hosting, niche focus. Everything we build must serve at least one of these. Work that serves none is deferred.

## Implications

- The immediate build focus is the B2B GUI in Svelte — not the geometry kernel, not 3D, not C++.
- The asset-graph data core (Organization → Project → Graph → Output) is the schema the managed-hosting product is built around.
- The approval workflow (draft → review → approved → shipped) is the B2B feature that justifies the Business tier.
