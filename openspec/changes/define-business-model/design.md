# Design: Define Business Model

## The problem restated

Pricing, customer definition, GTM philosophy, and the funding narrative are each stated in 2-3 places. The
pricing ladder in the b2b-saas pattern, the pricing table in the bets spec, and the pricing ladder in the
business-model spec do not agree in wording (though they agree in intent). The niche sentence is copy-pasted
between a bet and a business spec. When any of these changes, the copies silently diverge. The fix is the
same one the other spine changes use: **one home, the rest are pointers.**

## The core decision — business model is one document

This change owns the *decisions*: who the customer is, what we charge, how we go to market, what we pitch.
It does not own the *implementation* of those decisions (Stripe integration, seat enforcement, VPC deploy
— those are build work sequenced in `define-build-focus`). Keeping "what we decided" separate from "what we
build this sprint" is what lets the model stay stable while the build focus moves.

## The customer definition (the niche, canonical)

*Small product teams who generate Svelte/HTML marketing pages from a node graph and need them approved and
hosted under their own domain.*

This is the one sentence everything is sold against. It is referenced by Bet 4 (`define-product-bets`) and
by `define-build-focus` (the B2B surface is built for this person). It is not restated anywhere. The asset
graph (`Organization → Project → Graph → Output`) maps to this customer's mental model: an org with seats,
projects, libraries, and an approval chain.

## The pricing ladder and why managed is the wedge

The four tiers (Free/Pro/Business/Managed) use MicroConf anchoring — each tier exists to make the next one
down look like the obvious choice. **Managed is the funding wedge** because compliance is the lock-in:
enterprise won't put generated product code on a shared cloud without a VPC/on-prem option. That single
requirement unlocks the $1k+/mo floor.

Key architectural implication: **sell the Business tier first, build Managed on demand.** Don't build the VPC
deploy until a Business customer asks (and offers to pay). Build the *contract* (the tier) and the
*architecture* (tenant-isolated), defer the *implementation*. This is why pricing is a business-model
decision but the VPC deploy is a build-focus decision.

## The five principles, applied

| Principle | Engineering implication |
|-----------|------------------------|
| Niche down | The GUI serves one workflow: graph → generate → approve → host |
| Charge from day one | Stripe integration from day one of the B2B surface |
| Audience-first | Multi-tenant by `org_id` on every row (or schema-per-org) |
| Sell before building | Architecture is tenant-isolated; VPC deploy is config, not code |
| Support = product | Audit log, usage metering, org management baked in from the start |

## The funding narrative (canonical)

*"We are the managed-hosting layer for AI-generated product UI. Free codegen → team approval workflow →
VPC-hosted enterprise. Competitive with paper.design on the design surface, differentiated two steps deeper:
we don't just design, we generate, approve, and host the running page."*

This is the pitch. The reference folder (`references/`) is the proof we understand the primitives well
enough to assemble it.

## The lean build loop (sequencing)

1. **Ship the kernel** — DONE (`define-microkernel`).
2. **Ship the B2B surface** — NOW (`define-build-focus`: org, project, editor, approval, billing).
3. **Ship managed hosting** — WHEN a customer asks.
4. **Iterate in public** — Levelsio style.

## Risks / trade-offs

- **Risk:** the pricing ladder is guesses, not validated numbers. *Mitigation:* the ladder is explicitly a
  starting hypothesis; the falsifier in Bet 3 ("will a team actually pay?") is the validation gate, and
  the "charge from day one" principle means we learn real price sensitivity immediately.
- **Risk:** "sell before building Managed" leaves the VPC story vague for investors. *Mitigation:* the
  funding narrative names Managed as the wedge; the architecture (tenant-isolated) is built now, the deploy
  is deferred — that's a concrete answer, not a vague one.
- **Risk:** the niche is too narrow. *Mitigation:* the sentence is a focusing constraint, not a permanent
  prison; if the market pulls adjacent, the definition is updated here and the bets/build-focus track by
  reference.
