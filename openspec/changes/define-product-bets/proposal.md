# Change: Define Product Bets

## Why

The bets frame every feature decision — "does this serve a bet?" is the first question on any change. But
they're defined in `specs/02-product-bets.md`, echoed in `specs/03-b2b-business-model.md`, and re-listed in
`references/patterns/b2b-saas.md`. The niche sentence appears almost verbatim in two specs, so a feature
decision that checks "the bets" has to triangulate three documents. This change makes **this proposal the
single authoritative statement of the four bets**; the other documents point here.

## What Changes

- **Adopts the four bets as the decision frame.** Every feature serves at least one bet or is deferred
  (`define-build-focus`).
- **Defines each bet with a falsifier** — a concrete test that can prove the bet wrong.
- **Removes the duplicated pricing ladder, niche definition, and "not betting on" list from the bets.**
  Pricing/niche are owned by `define-business-model`; the not-building list by `define-build-focus`. The
  bets say *what*; the other docs say *who/how much/when*.

## The Four Bets

### Bet 1: IR as Moat
A typed, platform-agnostic intermediate representation that turns node graphs into product code.
Falsifier: can you add a new emit target (e.g. SVG) by writing one new function over the existing IR,
without touching the kernel? If yes, the bet holds. *(Defined in `define-microkernel`.)*

### Bet 2: Local-First Architecture
The document lives on disk; offline is the default; the server is a relay/cache, never the source of
truth; undo is a read of the event log. Falsifier: can two users edit the same document offline,
reconnect, and converge to identical state? *(Built in `build-collaboration`.)*

### Bet 3: B2B Managed Hosting
Free-to-try → paid team managed hosting (seats + VPC + approval workflow + SSO). The price ladder and
tier definitions are owned by `define-business-model`. Falsifier: will a small product team pay for
approval workflow + managed hosting? If yes, the bet holds.

### Bet 4: Niche Focus
Small product teams who generate Svelte/HTML marketing pages from a node graph and need them approved and
hosted under their own domain. The full customer definition and GTM philosophy are owned by
`define-business-model`. Falsifier: can we describe the ideal customer in one sentence? If yes, the bet
holds.

## Capabilities

- A four-bet frame every feature is checked against
- Falsifiers that make each bet disprovable, not decorative
- Clean ownership: bets (here) → pricing (`define-business-model`) → now-vs-later (`define-build-focus`)

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| This change | 0 | ~1 proposal + 1 design | Decision doc — no code |
| **Total delta** | — | **0 LOC** | Decision record only |

## Non-goals

- Pricing tiers and price points (owned by `define-business-model`).
- The full "what we're NOT building" list (owned by `define-build-focus`).
- Detailed GTM philosophy (owned by `define-business-model`).
- Feature definitions — the bets frame features; they don't define them.

## Supersedes / aligns

- `specs/02-product-bets.md`, niche in `specs/03`, pricing in `specs/02` + `b2b-saas.md` → point here.
