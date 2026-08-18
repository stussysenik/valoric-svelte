# Change: Live Preview Pane

## Why

Right now the "preview" is the visual canvas itself — you see nodes rendered
as the user composed them, but not the actual *output* that would be shipped.
Per `canvas-engine.md`: "Live preview of the *emitted* page — a second tiled
pane, eval-ing the IR." The canvas is for composing; the preview pane is for
seeing the real result. This split (compose left, preview right) is the
essential editor layout.

## What Changes

- A **tiled preview pane** sits beside (or toggle-tabbed with) the canvas.
- It renders the IR through the **HTML emit** pipeline (`emitHtml`) and
  displays the result in a sandboxed `<iframe>`.
- The preview **updates reactively** — every IR mutation triggers a re-emit
  and iframe refresh within one frame (sub-50ms target per AGENTS.md).
- A toggle switches between **HTML preview** and **Svelte source view** (the
  generated component code, read-only with copy).

## Capabilities

- Render the current IR as a live HTML page in a sandboxed iframe
- Auto-refresh on every IR change (reactive, not manual)
- Toggle between rendered preview and source code view
- Responsive preview: toggle viewport width (mobile / tablet / desktop)

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `PreviewPane.svelte` (new) | 0 | ~120 LOC |
| `EditorPage.svelte` | ~120 LOC | ~160 LOC (add pane layout + toggle) |
| `view-system.ts` | ~80 LOC | ~90 LOC (add preview mode state) |
| **Total delta** | — | **~300 LOC** |

## Non-goals

- Editing the preview directly (Onlook-style) — that's a separate change
- WebContainers integration (parked — requires isolated runtime)
- Collaborative cursors in preview (CRDT layer — deferred)
- Preview of other emit targets (PNG, PDF) — HTML + Svelte only for now
