# Spec 03: B2B Business Model (Levelsio / MicroConf Style)

**Status:** ACTIVE
**Source:** `references/patterns/b2b-saas.md`

## Context

The product bets (Spec 02) tell us WHAT to build. This spec tells us HOW to build it — the business philosophy, the go-to-market motion, the constraints that keep us focused.

## The Philosophy

### 1. Niche Down

Build for *small product teams who generate Svelte/HTML marketing pages from a node graph and need them approved and hosted under their own domain.*

Not "every designer." Not "every developer." A specific audience with a specific workflow. The narrower the niche, the easier the sale.

**Levelsio parallel:** Pieter Levels builds for indie makers, not enterprises. He builds in public, ships fast, and lets the audience pull the product forward.

### 2. Charge From Day One

Free tier is a trial, not a plan. Pro is live on day one. No "we'll monetize later."

The pricing ladder:
- Free = try it alone
- Pro = individual power user
- Business = team with approval workflow
- Managed = enterprise with compliance needs

Each tier exists to make the next one down look like the obvious choice.

### 3. Audience-First

Build for 50 orgs at $79/seat, not 50,000 individuals at $5.

The asset-graph `Organization` is the audience unit. We sell to orgs, not individuals. The org has seats, projects, libraries, and an approval chain.

### 4. Sell the Business Tier First, Build Managed on Demand

Don't build the VPC deploy until a Business customer asks for it (and offers to pay). Build the *contract* (the tier) and the *architecture* (tenant-isolated), defer the *implementation*.

### 5. Support = Product

In managed hosting, your Slack/email response time IS the feature. Price it in.

## The Funding Narrative

"We are the managed-hosting layer for AI-generated product UI. Free codegen → team approval workflow → VPC-hosted enterprise. Competitive with paper.design on the design surface, differentiated two steps deeper: we don't just design, we generate, approve, and host the running page."

## The Lean Build Loop

1. **Ship the kernel** — DONE (IR pipeline, fold, emit, eval, events)
2. **Ship the B2B surface** — NOW (org dashboard, project management, approval workflow)
3. **Ship managed hosting** — WHEN a customer asks
4. **Iterate in public** — Levelsio style

## What This Means for Engineering

| Principle | Engineering implication |
|-----------|------------------------|
| Niche down | The GUI serves one workflow: graph → generate → approve → host |
| Charge from day one | Stripe integration from day one of the B2B surface |
| Audience-first | Multi-tenant by `org_id` on every row (or schema-per-org) |
| Sell before building | Architecture is tenant-isolated; VPC deploy is config, not code |
| Support = product | Audit log, usage metering, org management baked in from the start |

## Decision

We build the B2B surface NOW. We defer managed hosting implementation until a customer asks. We charge from day one. We niche down to marketing page generation for small product teams.

## Implications

- The next sprint is the B2B GUI: org dashboard, project management, seats, approval workflow.
- Stripe integration is a day-one feature, not a day-thirty feature.
- The asset-graph schema (`Organization → Project → Graph → Output`) is the data model.
- We do NOT build: geometry kernel productization, 3D viewport productization, C++ rewrite, Blender MCP productization. These are side quests.
