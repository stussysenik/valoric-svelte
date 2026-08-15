# Pattern: B2B Managed Self-Hosting SaaS

This is the **business model** doc. Free-to-try + managed-hosting SaaS, the
wedge against paper.design. MicroConf principles (niche down, charge from day
one, sell to a known audience, not "grow at all costs") applied to valoric.

## The model, in one line

**Free single-player codegen → paid team managed hosting (seats + VPC +
approval workflow + SSO).** The product is free to *try alone*; you pay to
*operate it with a team, under your own roof, with compliance.*

## Pricing structure (tiered — MicroConf-style anchoring)

| Tier | Price motion | What it is |
|------|--------------|------------|
| **Free** | $0 | 1 project, single user, public-cloud hosting, community support. The *try*. |
| **Pro** | ~$29/seat/mo | Unlimited projects, team libraries, private projects, version history, email support. The *individual pro*. |
| **Business** | ~$79/seat/mo | Everything in Pro + asset approval workflow (status chain), shared component libraries, audit log, priority support. The *team*. |
| **Managed / Enterprise** | custom ($1k+/mo floor) | **Self-hosted / VPC deploy**, SCIM/SAML SSO, dedicated instance, SLA, custom emit targets, white-glove onboarding. The *funding wedge*. |

**Anchoring:** Managed is priced to make Business look reasonable; Business
makes Pro look essential; Pro makes Free feel like a real trial, not a toy.
Classic MicroConf price ladder — each tier exists to make the next one down look
like the obvious choice, with Managed as the high-signal enterprise anchor.

## Why "managed self-hosting" is the right wedge

- **Compliance is the lock-in.** Enterprise won't put generated product code on
  a shared cloud without a VPC/on-prem option. This is the single feature that
  unlocks the $1k+ floor.
- **It's a natural upgrade**, not an upsell — teams start on Business, hit a
  compliance wall, and *ask* for managed hosting. You're not selling, you're
  unblocking.
- **Hosting is a real cost you can mark up.** Compute + object storage + egress
  have a COGS; managed hosting prices at 3-5x COGS with SLA/SOC2 as the margin
  justification.

## What "managed hosting" actually builds (the engineering surface)

```
┌───────────────────────────────────────────────────────────┐
│  Control plane (SaaS, you run this once)                  │
│   ├─ org/seat/billing (Stripe)                            │
│   ├─ tenant provisioning (spin up a tenant instance)      │
│   └─ update/rollout pipeline                              │
└───────────────────────────────────────────────────────────┘
            │ provisions
            ▼
┌───────────────────────────────────────────────────────────┐
│  Tenant instance (per customer — their VPC / your cloud)  │
│   ├─ valoric app (this Svelte app, containerized)         │
│   ├─ API + codegen workers (IR → emit)                    │
│   ├─ Postgres (org data) + object storage (assets)        │
│   ├─ auth (SCIM/SAML via the IdP)                         │
│   └─ audit log + usage metering                           │
└───────────────────────────────────────────────────────────┘
```

**Minimum viable managed hosting for the prototype:** a single-tenant
container (Docker) of this app + Postgres + S3, deployable to a customer's
cloud via a compose file or a one-line CLI. SOC2/SCIM come *after* the first
paying managed customer — but the architecture must not paint you into a corner.

## MicroConf principles, applied

1. **Niche down.** Not "every designer." Specific: *small product teams who
   generate Svelte/HTML marketing pages from a node graph and need them approved
   and hosted under their own domain.* That's a sentence you can sell to.
2. **Charge from day one.** Free tier is a trial, not a plan. Pro is live on
   day one. No "we'll monetize later."
3. **Audience-first.** The asset-graph `Organization` is the audience unit.
   Build for 50 orgs at $79/seat, not 50,000 individuals at $5.
4. **Sell the business tier first, build managed on demand.** Don't build the
   VPC deploy until a Business customer asks for it (and offers to pay). Build
   the *contract* (the tier) and the *architecture* (tenant-isolated), defer the
   *implementation*.
5. **Support = product.** In managed hosting, your Slack/email response time
   *is* the feature. Price it in.

## The funding narrative

"We are the managed-hosting layer for AI-generated product UI. Free codegen →
team approval workflow → VPC-hosted enterprise. Competitive with paper.design on
the design surface, differentiated two steps deeper: we don't just design, we
*generate, approve, and host* the running page." That's the pitch. The reference
folder is the proof you understand the primitives well enough to assemble it.
