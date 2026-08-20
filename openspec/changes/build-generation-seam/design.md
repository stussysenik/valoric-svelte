# Design: Build Generation Seam

## The problem restated

The generation seam is wired end-to-end — prompt → factory → generator → IR → document → activity log — but its output is flat. The offline mock (`mock-generator.ts`) composes raw primitives with a `textNode`/`buttonNode` helper and a static feature-card body; the live prompt (`system-prompts.ts`) teaches the IR grammar but only expresses layout as prose the model ignores. Design knowledge has no executable home. The fix is to give it one, without breaking the closed algebra that every other layer relies on.

## The core decision — meta-components compose existing node kinds; they do not add new ones

A meta-component is a **typed builder function** that returns an existing `NodeKind` (stack/grid/text/button) with the right step, weight, gap, measure, semantic color, radius, and border for its role baked in. They are a pure design layer on top of the IR, not new grammar. The closed algebra (`define-microkernel` law 4 + the `NodeKind` union at `ir.ts:140`) stays closed: every emit target keeps working, the parser needs no change, and the compiler keeps enforcing exhaustiveness everywhere else.

This is the essentialist move. The IR already has everything a designed page needs — 11 node kinds plus a full style-token seat (step, weight, gap, measure, color, radius, border; see `system-prompts.ts`). What it lacks is *composition knowledge*: which tokens go together for a hero vs. a pricing tier. That knowledge belongs in a thin design layer, not in the grammar.

### Two paths considered

**Path A — add new `NodeKind` variants** (`NHero`, `NPricingCard`, `NFeatureGrid`, …).

This is the obvious wrong turn. A new variant:
- forces a parser change (new Gate cases in `parse.ts`),
- forces an emit change in **every** target (Svelte now; SVG/HTML/PNG later — the emit matrix in `ir-and-codegen.md`),
- forces the same change through `fold`/`eval`/`serialize` if the kind carries behavior,
- and bloats the algebra for something that is purely presentational composition.

The compiler *would* enforce completeness (law 4) — but that's a cost, not a benefit. Every future emit target pays it forever.

**Path B — typed builders over existing kinds** (chosen).

A hero is a vertical stack with a display-weight heading, a comfy-width subhead, a between gap, and a primary CTA. That is *already expressible* today. The builder (`heroSection`) just captures the recipe so it's reused exactly instead of reinvented per-generation. No parser change, no emit change, no grammar change. The design knowledge becomes executable and testable in one file.

**Composition wins** because the thing being modeled (a designed section) is already expressible as assembly of existing primitives; a new variant would pay the parser-and-every-emitter tax for zero expressive gain. The escape hatch in `define-microkernel` exists for concepts that *cannot* be composed — a hero is not one of them.

## One vocabulary, two consumers

Two consumers, one source of truth (`meta-components.ts`):

1. **Mock generator** calls the builders directly → deterministic, instant, offline demo quality. The mock becomes a faithful preview of what the live model is taught to produce.
2. **Live system prompt** references the same builders as a taught *Component vocabulary* — concrete JSON shapes the model should compose with, not prose rules it ignores.

This closes the loop: the offline demo previews the live output because both speak the same component language. Models imitate concrete shapes far more reliably than they follow prose, so the vocabulary section uses example JSON (shapes the parser already accepts), not abstract rules.

## The vocabulary

Each builder takes the data its role needs and returns a designed `NodeKind`. Design tokens are fixed inside the builder — the model/mock can't mis-scale a hero.

| Builder | Role | Composes |
|---------|------|----------|
| `heroSection(tagline, headline, subhead?, cta?)` | Page hero | display heading + comfy subhead + primary CTA, centered, between gap |
| `featureCard(title, body)` | Feature tile | bold title + snug body, within gap |
| `featureGrid(features)` | Feature row | `NGrid` c3 (c2 if <3) of `featureCard`s |
| `pricingTier(name, price, period, features, cta, popular?)` | Pricing tile | bold name + display price + feature list + CTA; popular gets emphasis |
| `ctaBanner(headline, subhead?, cta?)` | Conversion band | tinted bg + centered headline + CTA |
| `testimonialCard(quote, author, role)` | Social proof | body quote + medium author + ink role |
| `section(eyebrow?, heading?, body?, kids?)` | Generic vertical rhythm | the between-gap wrapper most sections share |

These seven cover every recipe in `recipes.ts` (landing, pricing, feature grid, newsletter, testimonials) and the mock's dynamic builder.

## How the seam stays honest

- **IR is still the source of truth** (`define-microkernel` law 1). Builders return `NodeKind`; nothing flows back from rendered output.
- **All mutation is still append-only.** `PromptPanel` applies generated IR through `document.load` and records a `'generate'` entry (actor `golem`) in `log.ts`. Undo is still a log replay. The builders don't touch the log — they're pure functions; the panel owns the event.
- **The factory stays the seam.** `createDefaultGenerator()` still resolves mock-offline / live-with-key. Builders live *inside* the mock; the prompt references them. No caller imports a builder directly.

## Risks / trade-offs

- **Risk:** too many fixed builders → rigid, samey pages. *Mitigation:* builders accept content args (copy, feature count, popular flag) so output varies with the prompt; `extract.ts` already extracts entities to feed them.
- **Risk:** the live model ignores the vocabulary section. *Mitigation:* the vocabulary is demonstrated as concrete JSON shapes the parser already accepts, not abstract rules — models imitate shapes reliably.
- **Risk:** design tastes change and builders hardcode tokens. *Mitigation:* tokens live in one builder file; retuning spacing/scale is a single-file edit, not a grammar migration.
- **Risk:** mock and live drift apart again. *Mitigation:* both consume the same `meta-components.ts`; a test asserts the prompt's example shapes match builder output structurally.
