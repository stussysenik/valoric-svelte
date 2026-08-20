# Tasks — Build GUI System

Phase dependencies: P1 → P2 → P3 → P4.

## Phase 1 — Single Org Store (foundation)
- [ ] Move remaining org fields into `asset-graph.ts` `Organization` type (domain, inviteCode) — or confirm all needed fields already exist
- [ ] Add `updateOrgSettings(orgId, {name, slug, domain, plan})` to `asset-graph.ts` if missing
- [ ] Re-wire `SettingsPage`, `BillingPage`, `AppShell`, `DashboardPage` consumers from `orgStore` to `assetGraph.currentOrg`
- [ ] Re-wire `billing.ts` `monthlyCost` derived to read members from `currentOrg` (drop the `$lib/org.js` import)
- [ ] Delete `src/lib/stores/org-store.ts`; remove its localStorage key references
- [ ] Verify: `grep -r "org-store" src/` returns zero hits
- [ ] Verify: `npx tsc --noEmit` passes; `npx vitest run` → all pass

## Phase 2 — Real Approval Workflow
- [ ] Point `EditorPage` status bar at the active output's `Output.status` (via `activeOutput` derived) instead of the global `status` store
- [ ] Wire advance/revert buttons to `assetGraph.changeOutputStatus(...)` using `OutputAction` (submit/approve/ship/reject)
- [ ] Remove the global demo `status.ts` store (or reduce it to a pure type/export if types are shared)
- [ ] Verify: advancing status on one output does not affect another output
- [ ] Verify: `npx tsc --noEmit` passes; `npx vitest run` → all pass

## Phase 3 — Stripe Billing
- [ ] Add a server-side Checkout Session creator (edge function or thin backend) keyed on `billing.ts` `PLANS` price/seat; mount under `/api/stripe/checkout`
- [ ] Replace `BillingPage` "Upgrade" local mutation with a redirect to the Checkout Session; replace hardcoded invoices with real invoice data from the Stripe customer portal / API
- [ ] Add a Stripe webhook handler for `checkout.session.completed` + `customer.subscription.updated` → sync entitlement to `org.plan` via `assetGraph.updateOrg`
- [ ] Add Stripe customer portal link for plan/invoices management
- [ ] Verify: `BillingPage` upgrade redirects to Stripe Checkout in test mode
- [ ] Verify: no Stripe secret lives client-side (grep `sk_live_` / `sk_test_` in `src/` → zero hits; only `pk_test_` publishable key)
- [ ] Verify: `npx tsc --noEmit` passes; `npx vitest run` → all pass

## Phase 4 — Audit Log Page + Design System Completion
- [ ] Create `AuditLogPage.svelte` — renders `assetGraph.auditForOrg(orgId)`: timestamp, actor, action, target; filter by action type; export-to-JSON button
- [ ] Add route guard: audit log is Business-tier-gated (reads `currentOrg.plan`); show upgrade prompt for free/pro
- [ ] Add `#/audit` route to `router.ts` + sidebar entry (Business tier); add route transitions
- [ ] Migrate `uno.config.ts` to `presetTachyons()` base + thin custom layer (palette `ink`/`paper`, shadow scale); delete duplicated rules the preset generates
- [ ] Replace `app.css` hand-written `@media` responsive utilities (the preset generates them); keep tokens + reset
- [ ] Diff all 6 pages visually against pre-migration screenshots; fix regressions
- [ ] Verify: `grep -r "<style" src/lib/pages/` → zero hits (pages stay style-free)
- [ ] Verify: `npx svelte-check` → 0 errors; `npx tsc --noEmit` passes; `npx vitest run` → all pass; `npx vite build` succeeds

## Verification
- `npx svelte-check` → 0 errors
- `npx tsc --noEmit` → 0 errors
- `npx vitest run` → all pass
- `npx vite build` → builds successfully
- `grep -r "org-store" src/` → 0 hits (consolidation done)
- `grep -r "sk_.*" src/` → 0 hits (no server secret client-side)
- Manual: free org → audit log shows upgrade prompt; business org → audit log renders + filters + exports
- Manual: two outputs in editor → each carries independent status
- Manual: Billing "Upgrade" → Stripe Checkout redirect (test mode)
