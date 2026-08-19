# Change: Generative UX + Visible Activity Log

## Why

The editor "looks dummy and nothing is generating." Two root causes:

1. **PromptPanel.svelte is a stub.** It fakes generation with an 800ms `setTimeout` and never calls the AI layer. The AI layer (`src/lib/ai/`) is fully built — a mock generator that builds real IR from entity extraction, plus a Cerebras live provider — but nothing wires it to the UI. The product's core differentiator ("one prompt turns intent into a structured UI graph") is invisible.

2. **The activity log is invisible.** `log.ts` records every mutation with actor/op/summary/before-after (the B2B audit trail), but no surface shows it. A log that nobody sees is the same as no log.

This change makes generation real and visible: prompt → generator → IR diff → live canvas, with recipe chips for quick starts, plus an Activity Panel that renders the contextual log. The result is a dynamic, generative feel — the canvas reacts to prompts.

## What Changes

- **Wire PromptPanel to the generator factory.** On submit, call `createDefaultGenerator().generate({ text, prior })`. Mock provider works offline (deterministic, instant); Cerebras flips on automatically when `VITE_CEREBRAS_API_KEY` is set. Real loading/error/refused states from `GenerationStatus`.
- **Apply generated IR through the document store** — parse → replace root → record a `'generate'` log entry (actor: `golem`). Never bypass the event log. Undo = replay up to N (already supported).
- **Recipe chips** in the prompt panel: "Landing page", "Pricing", "Feature grid", "Newsletter signup", "Testimonial section". Clicking fills the prompt. Structured starting points, not a blank box.
- **Activity Panel** (new): renders `log.ts` entries newest-first in the editor sidebar. Each row: actor icon, op, human-readable summary, timestamp. This is the visible audit trail — B2B-ready.
- **Canvas reacts to generation.** After a generate, re-fit camera to the new content and pulse the canvas so the change is felt.

## Non-goals

- Brownfield iteration (prompt edits existing doc). Mock is greenfield-only; that's the live provider's job. Out of scope.
- Streaming token display. Whole-document generation only.
- Rich log filtering/export. Plain chronological list; export comes later.

## Capabilities

- Type a prompt → Generate → canvas populates with real IR nodes
- Recipe chips for quick-start prompts
- Loading spinner, error + retry on refusal
- Undo a generation (event log replay)
- Live Activity Panel showing who did what, when

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `PromptPanel.svelte` | 36 LOC | ~110 LOC (wire generator + recipes + states) |
| `src/lib/ai/recipes.ts` (new) | 0 | ~50 LOC |
| `ActivityPanel.svelte` (new) | 0 | ~90 LOC |
| `EditorPage.svelte` | 133 LOC | ~150 LOC (mount Activity Panel) |
| `Canvas.svelte` | ~380 LOC | ~390 LOC (camera re-fit on generate) |
