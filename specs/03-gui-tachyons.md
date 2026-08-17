# Spec 03: GUI — Tachyons-First Responsive Design System

## Status: ACTIVE

## Context

The GUI exists but uses hand-written `<style>` blocks in every component. This creates:
- Inconsistent spacing, typography, and color usage
- No responsive behavior (desktop-only fixed widths)
- A generic Vite starter `app.css` (purple accent) that contradicts the brand
- No utility-class discipline — every component reinvents the wheel

The product thesis: **Valoric is the collaborative engine for small product teams who generate Svelte/HTML marketing pages from a node graph.** The GUI must reflect this — minimalist, essentialist, focused on routing and content. No chrome for chrome's sake.

## Decision

1. **UnoCSS with Tachyons preset** as the sole styling mechanism
2. **Eliminate all `<style>` blocks** — replace with utility classes
3. **Responsive-first**: mobile → tablet → desktop via Tachyons breakpoints
4. **Branded design system**: ink/paper palette, SF Pro Text, blue accent
5. **AppShell**: responsive sidebar (drawer on mobile, fixed on desktop)
6. **All pages**: max-width containers, responsive grids, proper spacing scale

## Design Tokens (mapped to Tachyons conventions)

| Token | Value | Tachyons Mapping |
|-------|-------|------------------|
| `--ink-100` | `#141414` | `near-black` |
| `--ink-70` | `#575757` | `dark-gray` |
| `--ink-50` | `#8C8C8C` | `mid-gray` |
| `--ink-30` | `#BDBDBD` | `silver` |
| `--paper-0` | `#FFFFFF` | `white` |
| `--paper-10` | `#FCFCFC` | `near-white` |
| `--paper-20` | `#F5F5F5` | `light-gray` |
| `--paper-30` | `#EBEBEB` | `light-silver` |
| `--paper-40` | `#E0E0E0` | `moon-gray` |
| `--blue-60` | `#0D82F5` | `blue` |
| `--blue-70` | `#0A66C2` | `dark-blue` |
| `--green-60` | `#14AE5C` | `green` |
| `--red-60` | `#E5484D` | `red` |

## Breakpoints (Tachyons default)

- `ns` : min-width 30em (480px) — not-small / tablet
- `m`  : min-width 30em — medium / tablet
- `l`  : min-width 60em — large / desktop

## Component Refactor Plan

### Foundation
- [ ] `uno.config.ts` — add `presetTachyons()`
- [ ] `app.css` — minimal reset + branded base (no purple)
- [ ] `router.ts` — add route transitions

### Shell
- [ ] `AppShell.svelte` — responsive sidebar (drawer on mobile, fixed on desktop)

### Pages
- [ ] `LandingPage.svelte` — responsive hero, feature grid (1→2→3 cols)
- [ ] `PricingPage.svelte` — responsive tier grid (1→2→4 cols)
- [ ] `DashboardPage.svelte` — responsive panels, mobile-friendly forms
- [ ] `EditorPage.svelte` — responsive palette + canvas + properties
- [ ] `BillingPage.svelte` — responsive plan grid
- [ ] `SettingsPage.svelte` — responsive card grid

### Components
- [ ] `Toolbar.svelte` — responsive overflow
- [ ] `Canvas.svelte` — responsive canvas
- [ ] `PropertyPanel.svelte` — responsive panel
- [ ] `PromptPanel.svelte` — responsive input
- [ ] `NodeGraphCanvas.svelte` — responsive canvas
- [ ] `GraphNode.svelte` — responsive nodes
- [ ] `ThreeViewport.svelte` — responsive viewport
- [ ] `BlenderPanel.svelte` — responsive panel

## Implications

- No more `<style>` blocks in any component
- All styling via `class="..."` with Tachyons utilities
- Responsive behavior is automatic via breakpoint prefixes
- Bundle size drops (UnoCSS purges unused utilities)
- Consistent design language across all surfaces
- The brand is enforced by the utility classes, not by custom CSS

## References

- `specs/01-architecture.md` — IR pipeline, local-first
- `specs/02-product-bets.md` — B2B pricing, customer profile
- `references/patterns/b2b-saas.md` — MicroConf principles
- `references/patterns/canvas-engine.md` — node-graph editor
