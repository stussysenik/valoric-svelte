# Change: B2B Asset Graph Invariants

## Why

The asset graph (`Organization → Project → Graph → Output`) is the B2B data core, but it has no invariants. An org can have zero owners. A plan can teleport from `managed` to `free`. A member can leave 50 duplicate feedback entries. Seats can diverge from actual member count. The billing store and org store describe the same org with different types.

We're building the universal B2B design/codegen engine. The data core needs to be airtight — enterprise customers will probe every edge case. Right now the types allow every invalid state.

## What Changes

- **Minimum owner invariant** — an org cannot exist without at least one owner
- **Plan state machine** — upgrades/downgrades follow rules, no teleportation
- **Feedback deduplication** — one feedback per member per output
- **Seat invariant** — `purchasedSeats >= actualMembers` enforced at every mutation
- **Single org store** — consolidate `org-store.ts` into `asset-graph.ts`

## Capabilities

- Orgs that always have an owner (no orphaned tenants)
- Plan changes that respect business rules
- Clean feedback (no spam)
- Seats that always cover members
- One canonical `Organization` type

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `src/lib/core/asset-graph.ts` | ~180 LOC | ~200 LOC (invariants in types) |
| `src/lib/stores/asset-graph.ts` | ~400 LOC | ~450 LOC (invariant checks at mutations) |
| `src/lib/stores/org-store.ts` | ~150 LOC | 0 LOC (deleted — consolidated) |
| `src/lib/stores/billing.ts` | ~130 LOC | ~100 LOC (derive seats from org) |
| **Total delta** | — | **~180 LOC** |

## Non-goals

- Billing cycle proration (v1 is simple seat * price)
- Seat reservations / pending invites (deferred)
- Multi-org memberships (one user = one org for now)
