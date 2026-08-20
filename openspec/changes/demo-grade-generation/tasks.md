# Tasks — Demo-Grade Generation

**Phase dependencies:** 1 → 2 → 3 → 4 (each phase verifies before the next starts).
**Binary truth:** no checkbox ticks without terminal-verified evidence (`npx vitest run`, `npx tsc --noEmit`).

## Phase 1 — Meta-component vocabulary

- [ ] **1.1** Create `src/lib/ai/meta-components.ts` with typed builders: `heroSection`, `featureCard`, `featureGrid`, `pricingTier`, `ctaBanner`, `testimonialCard`, `section`. Each composes existing `NodeKind`s with design tokens baked in (step/weight/gap/measure/color/radius/border). No new IR kinds.
- [ ] **1.2** Create `src/lib/ai/meta-components.test.ts`: every builder's output passes `parseApp` (both gates); headline step > body step on a hero; popular pricing tier carries emphasis.

**Verify:** `npx vitest run src/lib/ai/meta-components.test.ts` green.

## Phase 2 — Mock composes meta-components

- [ ] **2.1** Refactor `mock-generator.ts` `buildDynamicLanding` to compose pages from the meta-component builders (hero + featureGrid + optional pricingTier/ctaBanner from extracted entities). Remove the flat `textNode`/`buttonNode` helpers and the static feature-card body.
- [ ] **2.2** Keep entity extraction feeding content into builders; keep `fromCache: true`, `attempts:1`, fully offline.

**Verify:** `npx vitest run` green; manual `generate` of a landing prompt yields a hero + feature grid with no boilerplate body text.

## Phase 3 — Live prompt teaches the vocabulary

- [ ] **3.1** Add a *Component vocabulary* section to `system-prompts.ts`: concrete JSON shapes for hero + pricing tier (and reference the rest), instructing the model to compose from them. Shapes must match what the builders produce and pass the parser.
- [ ] **3.2** Keep all existing rules and quality gates intact; vocabulary is additive.

**Verify:** `npx tsc --noEmit` green; the prompt's example shapes pass `parseApp` (assert in a quick scratch test or gate check).

## Phase 4 — Gate + ship

- [ ] **4.1** Full gate: `npm run verify` (svelte-check + tsc + vitest + build) green.
- [ ] **4.2** Commit atomically; update `EXECUTION-ORDER.md` if this supersedes the older `prompt-to-ir` / `generative-ux` scope.

**Verify:** clean `verify.sh` output; commit on the branch.
