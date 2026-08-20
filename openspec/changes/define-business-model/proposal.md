# Change: Define Business Model

## Why

The business model — who we sell to, how we price it, and how we go to market — is currently defined in at
least three places that have drifted: `specs/03-b2b-business-model.md`, the pricing ladder in
`references/patterns/b2b-saas.md`, and the pricing table in `specs/02-product-bets.md` Bet 3. The niche
customer sentence appears almost verbatim in both a bet and the business-model spec. When pricing or
positioning changes, there is no single place to edit. This change makes **this proposal the single
authoritative statement of the business model**: customer definition, pricing ladder, GTM philosophy, and
the funding narrative. The other documents point here.

## What Changes

- **Adopts the one-sentence customer definition** as the canonical niche: *small product teams who generate
  Svelte/HTML marketing pages from a node graph and need them approved and hosted under their own domain.*
  Bet 4 in `define-product-bets` references this; it does not restate it.
- **Adopts the pricing ladder** as the canonical price table (Free → Pro → Business → Managed), with the
  anchoring logic that each tier exists to make the next one down look like the obvious choice.
- **Adopts the five MicroConf principles** as the GTM philosophy: niche down, charge from day one,
  audience-first, sell before building, support = product.
- **Adopts the funding narrative** as the canonical pitch.
- **Adopts the lean build loop** as the canonical sequencing (kernel done → B2B surface now → managed on
  demand → iterate in public).

## The Pricing Ladder

| Tier | Price | What it is |
|------|-------|-----------|
| **Free** | $0 | 1 project, single user, public cloud, community support. The *try*. |
| **Pro** | ~$29/seat/mo | Unlimited projects, team libraries, private projects, version history. The *individual pro*. |
| **Business** | ~$79/seat/mo | Approval workflow, shared component libraries, audit log, priority support. The *team*. |
| **Managed** | custom ($1k+/mo floor) | Self-hosted/VPC, SCIM/SAML SSO, dedicated instance, SLA, custom emit targets. The *enterprise wedge*. |

**Anchoring:** Managed makes Business look reasonable; Business makes Pro look essential; Pro makes Free
feel like a real trial.

## Capabilities

- A one-sentence customer definition that every feature can be sold against
- A four-tier pricing ladder with anchoring logic
- A GTM philosophy (five principles) that constrains how we build and sell
- A funding narrative for investor/conversation use
- A lean build loop that sequences delivery

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| This change | 0 | ~1 proposal + 1 design | Decision doc — no code |
| **Total delta** | — | **0 LOC** | Decision record only |

## Non-goals

- Payment implementation (Stripe integration is a feature; the *decision to charge* is here).
- The full "what we're NOT building" list (owned by `define-build-focus`).
- Seat/billing enforcement logic (that's build work under `define-build-focus`).

## Supersedes / aligns

- `specs/03-b2b-business-model.md` → points here.
- `references/patterns/b2b-saas.md` → recon reference only; the *business-model definition* lives here.
- Pricing table in `specs/02-product-bets.md` Bet 3 → points to `define-product-bets`, which points here.
- Niche sentence in `specs/02` Bet 4 → points to `define-product-bets`, which points here.
