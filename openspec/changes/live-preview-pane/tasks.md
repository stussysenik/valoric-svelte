# Tasks — Live Preview Pane

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Preview Pane Skeleton
- [ ] Create `src/lib/components/PreviewPane.svelte` — accepts the IR `App` as a prop
- [ ] Render a sandboxed `<iframe>` with `srcdoc` bound to `emitHtml($document.root, null).full`
- [ ] Add `previewMode` to `view-system.ts` store: `'visual' | 'preview'`
- [ ] Add a mode toggle button to `Toolbar.svelte`

## Phase 2 — Reactive Refresh
- [ ] Make the iframe `srcdoc` a `$derived` value that re-computes on every `$document` change
- [ ] Verify refresh latency: IR edit → iframe update < 50ms (console.time in dev)
- [ ] Add a "Source" toggle within the preview pane to switch between rendered HTML and the Svelte source (`emitSvelteSource`)
- [ ] Style the preview pane container with UnoCSS — proper overflow, rounded corners, shadow

## Phase 3 — Responsive Viewport Controls
- [ ] Add viewport width presets: mobile (375px), tablet (768px), desktop (1280px)
- [ ] Center the iframe at the selected width with a subtle device-outline background
- [ ] Persist the selected viewport width to localStorage

## Verification
- `npx svelte-check` → 0 errors
- `npx vitest run` → all pass
- Manual: edit a node's text → preview iframe updates without manual refresh
- Manual: toggle viewport preses → iframe resizes and re-centers
