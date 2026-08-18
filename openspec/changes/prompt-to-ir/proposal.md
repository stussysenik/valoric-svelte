# Change: Prompt-to-IR Pipeline

## Why

The "magical one-liner" is the differentiator: "One prompt turns intent into a
structured UI graph." Right now `PromptPanel.svelte` exists but the AI seam
(`src/lib/ai/`) is a mock — it doesn't transform natural language into IR
mutations. This change wires the prompt panel to the AI generators so that
user intent becomes a real IR diff applied to the live document.

## What Changes

- Wire `PromptPanel.svelte` to the existing AI generator factory
  (`src/lib/ai/`). The panel sends the prompt + current IR context to the
  generator.
- The generator returns an **IR diff** (a partial `App` or a set of node
  operations) that gets folded into the current document through the
  `document` store — never bypassing the event log.
- A **recipe system**: pre-built prompt templates ("Birthday card", "Pricing
  page", "Landing hero") that seed the prompt field. This is the "interview
  recipes" mode — structured starting points, not a blank box.
- Loading state, error handling, and an "undo" path (the event log makes this
  a first-class read — undo = replay up to N).

## Capabilities

- Send a natural language prompt → receive an IR diff → apply to live document
- Recipe templates that pre-fill the prompt with structured starting points
- Loading spinner while generating
- Error state if generation fails (with retry)
- Undo the last generation via the history store

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `PromptPanel.svelte` | ~100 LOC | ~160 LOC (wire to AI + recipes + states) |
| `src/lib/ai/index.ts` | ~60 LOC mock | ~120 LOC (real generator + diff logic) |
| `src/lib/ai/recipes.ts` (new) | 0 | ~80 LOC (recipe templates) |
| `src/lib/stores/document.ts` | ~80 LOC | ~100 LOC (add `applyDiff` action) |
| **Total delta** | — | **~400 LOC** |

## Non-goals

- Streaming token-by-token output (v1 returns complete response)
- Multi-turn conversation context (single-shot prompt → diff)
- Image/ screenshot input (text-only for now)
- WebContainers execution of generated code (parked)
