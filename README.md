# Valoric Svelte

Branded string IDs make a project delete impossible to aim at a graph.

**Reviewed 2026-11-27** · 2026-08-15 → 2026-08-25 · 66 commits

- **What it is** — Svelte 5 canvas editor with a TypeScript IR, pure fold, and emitters into HTML and Svelte source.
- **Focus** — Binds visual graph edits and generated code to one immutable tree instead of two competing sources.
- **Learning outcome** — Drag components on an infinite canvas, then export self-contained Svelte or HTML with no runtime dependency.
- **Innovation** — Every ID is a zero-cost branded string tag, and the event union is exhaustive, so a missed event kind or transposed ID fails at compile time.
- **Build** — 10 days, 66 commits

## Screenshots / evidence

![Landing surface for the compose → generate → ship flow](editor-current.png)

Captured landing page with the three-step product story.

## Run

```bash
npm run dev
npm run build
npm run check
npm run test
```
