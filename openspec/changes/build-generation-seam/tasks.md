# Tasks — Build Generation Seam

Phase dependencies: P1 → P2 → P3 → P4 (each phase verifies before the next starts).

## Context — already landed (not this change's work)

The following exist and are verified done in `generative-ux-and-activity-log` (Phases 1–3 checked) and the
live prompt→IR wiring. This change builds on top of them; they are not re-implemented here.

- `src/lib/ai/recipes.ts` — 5 recipe templates; chips render in `PromptPanel.svelte`
- `PromptPanel.svelte` — wired to `createDefaultGenerator()`, real loading/error/refused states, empty-prompt guard
- `ActivityPanel.svelte` + `log.ts` — activity log renders golem/human entries newest-first
- `factory.ts`, `types.ts`, `cerebras-generator.ts`, `extract.ts` — the generator seam + live provider + entity extraction

## Phase 1 — Meta-component vocabulary

- [ ] **1.1** Create `src/lib/ai/meta-components.ts` with typed builders: `heroSection`, `featureCard`, `featureGrid`, `pricingTier`, `ctaBanner`, `testimonialCard`, `section`. Each composes existing `NodeKind`s (`NStack`/`NGrid`/`NText`/`NButton`) with design tokens baked in (step, weight, gap, measure, semantic color, radius, border). No new `NodeKind` discriminants.
- [ ] **1.2** Create `src/lib/ai/meta-components.test.ts`: every builder's output passes `parseApp` (both gates); hero headline step > subhead/body step; popular pricing tier carries emphasis (bg/border); `featureGrid` uses `c2` below 3 features, `c3` at 3+.

**Verify:** `npx vitest run src/lib/ai/meta-components.test.ts` green.

## Phase 2 — Mock composes meta-components

- [ ] **2.1** Refactor `mock-generator.ts` `buildDynamicLanding` to compose pages from the meta-component builders: `heroSection` at root top, `featureGrid` of `featureCard`s, optional `pricingTier` rows / `ctaBanner` from extracted entities.
- [ ] **2.2** Remove the flat `textNode`/`buttonNode` helpers and the static feature-card body (`"Built-in, ready to use, easy to customize."`).
- [ ] **2.3** Keep `extract.ts` feeding content (product name, features, style, tagline) into the builders; keep `fromCache: true`, `attempts: 1`, fully offline.

**Verify:** `npx vitest run` green; a landing prompt yields a hero + feature grid with no boilerplate body text; mock stays deterministic/offline.

## Phase 3 — Live prompt teaches the vocabulary

- [ ] **3.1** Add a *Component vocabulary* section to `system-prompts.ts`: concrete JSON shapes for a hero and a pricing tier (and reference the rest), instructing the model to compose from them. Shapes must match what the builders produce and pass the parser.
- [ ] **3.2** Keep all existing rules and quality gates intact; vocabulary is additive. Assert structural consistency between the prompt's example shapes and builder output.

**Verify:** `npx tsc --noEmit` green; the prompt's example shapes pass `parseApp`.

## Phase 4 — Gate + ship

- [ ] **4.1** Full gate: `npm run verify` (svelte-check + tsc + vitest + build) green.
- [ ] **4.2** Commit atomically. This supersedes `demo-grade-generation` and `prompt-to-ir` — those are now pointers here.

**Verify:** clean `verify.sh` output; commit on the branch.

## Verification

- `npx svelte-check` → 0 errors
- `npx tsc --noEmit` → 0 errors
- `npx vitest run` → all pass (incl. `meta-components.test.ts`)
- `npm run verify` → green (svelte-check + tsc + vitest + build)
- Manual: type a landing prompt → Generate → canvas shows a hero + designed feature grid, no boilerplate text
- Manual: generate → Activity Panel shows a `golem`/`generate` entry → undo reverts it
