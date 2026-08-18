# OpenSpec Conventions — Valoric Svelte

This folder IS the task queue (owner ruling). Repo contract: `/CLAUDE.md` (root).
This file governs how changes are written and executed here. Teacher devises
changes; Student attacks tasks — the split only works if every change is
executable without re-deriving intent.

## Product doctrine

**Valoric is the Svelte-first visual code engine.** The IR microkernel is the
moat — it turns node graphs into product code. Every change builds on top of
the kernel, never bypasses it. The styling law is UnoCSS + Tachyons (no
`<style>` blocks in components). State is `fold(events)` — append-only,
local-first, deterministic.

## Change anatomy

```
openspec/changes/<verb-led-id>/
  proposal.md   # Why / What Changes / Capabilities / Footprint estimate / Non-goals
  design.md     # only when architecture needs trade-off discussion
  tasks.md      # phased checkboxes; the executor's contract
  specs/<capability>/spec.md  # ## ADDED|MODIFIED|REMOVED Requirements, >=1 Scenario: each
```

- **Footprint estimate** is required in proposals. Grounded numbers beat adjectives.
- Validate before sharing: `openspec validate <id> --strict --no-interactive`.

## Execution discipline

- Every `tasks.md` declares phase dependencies at the top.
- **Binary truth**: no box ticks without terminal-verified evidence.
- Sequencing authority: `status.sh` board -> the most recently touched change is
  the queue head -> everything else is backlog.

## Non-negotiables

- **The IR is the source of truth.** UI is a projection, never the reverse.
- **No `<style>` blocks** — UnoCSS + Tachyons utility classes only.
- **Svelte 5 runes** — `$state`, `$derived`, `$effect` for all reactive state.
- **Local-first** — document lives on disk/IndexedDB, offline is default.
- **Strict TypeScript** — no `any`, no `as` outside parsers.
