# Tasks — Generative UX + Visible Activity Log

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Wire Prompt to Generator
- [ ] Create `src/lib/ai/recipes.ts` — 5 recipe templates (id, label, prompt, icon)
- [ ] Rewrite `PromptPanel.svelte`: import `createDefaultGenerator`, call `generate({ text, prior })` on submit, apply result to `document` store, record `'generate'` log entry (actor `golem`)
- [ ] Render recipe chips; clicking fills the prompt textarea
- [ ] Real loading (`generating`), error/refused (message + retry), idle states
- [ ] Empty-prompt guard

## Phase 2 — Visible Activity Log
- [ ] Create `ActivityPanel.svelte` — subscribe to `log.ts`, render newest-first, actor icon + op + summary + time
- [ ] Mount `ActivityPanel` in `EditorPage.svelte` sidebar (above or below PropertyPanel)

## Phase 3 — Canvas Reacts to Generation
- [ ] After a successful generate, re-fit camera to new content bounds
- [ ] Verify undo reverts a generation (event log replay)
- [ ] Full gate: `npm run verify` green (svelte-check + tsc + vitest + build)
