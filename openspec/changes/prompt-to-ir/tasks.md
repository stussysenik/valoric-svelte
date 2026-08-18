# Tasks — Prompt-to-IR Pipeline

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Wire Prompt to AI Generator
- [ ] Read existing `src/lib/ai/` to understand the current generator interface
- [ ] Wire `PromptPanel.svelte` form submit to call the AI generator with the prompt text
- [ ] Implement loading state (spinner) and error state (message + retry) in the panel
- [ ] The generator returns a partial IR (nodes to add/replace) — apply via `document` store dispatch

## Phase 2 — IR Diff Application
- [ ] Add `applyDiff` action to `document` store — takes a partial IR and produces the appropriate `ValoricEvent` entries
- [ ] Ensure diffs go through the event log (append-only, fold-compatible) — never mutate `App` in place
- [ ] Wire undo: the existing `history` store already supports `replay(events.upTo(n))` — expose an "Undo generation" button

## Phase 3 — Recipe Templates
- [ ] Create `src/lib/ai/recipes.ts` — export 5-8 recipe templates, each with: `id`, `label`, `prompt` (pre-filled text), `icon`
- [ ] Render recipe chips in `PromptPanel.svelte` — clicking a chip fills the prompt field
- [ ] Recipes: "Birthday card", "Pricing page", "Landing hero", "Newsletter signup", "Feature grid", "Testimonial section"

## Verification
- `npx svelte-check` → 0 errors
- `npx vitest run` → all pass
- Manual: type "make a hero section with a heading and CTA button" → IR diff applied → canvas updates
- Manual: click "Birthday card" recipe → prompt fills → submit → nodes appear
- Manual: generate → undo → document reverts to pre-generation state
