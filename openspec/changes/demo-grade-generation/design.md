# Design: Demo-Grade Generation

## The problem restated

Generation quality is the product loop, and it breaks in the same way on both paths:

- **Offline:** `buildDynamicLanding` composes raw primitives with a single `textNode()` helper and no design tokens. Every feature card is identical boilerplate.
- **Live:** the system prompt teaches the IR *grammar* but layout/design only as prose the model ignores.

Design knowledge has no executable home. The fix is to give it one.

## The core decision — meta-components as a design layer, not new grammar

A meta-component is a **typed builder function** that returns an existing `NodeKind` (stack/grid/text/button) with real design baked in: the right step, weight, gap, measure, semantic color, and hierarchy for its role. They are not new IR node kinds — the closed algebra stays closed, every emit target keeps working, and the parser needs no change.

This is the essentialist move: the IR already has everything a designed page needs (9 node kinds + a full style-token seat). What it lacks is *composition knowledge* — which tokens go together for a hero vs. a pricing tier. That knowledge belongs in a thin design layer, not in the grammar.

### Why not new node kinds?

Adding `NHero` / `NPricingCard` to `NodeKind` would:
- force a parser change (new Gate cases),
- force an emit change (every target must render the new kinds),
- and bloat the algebra for something that is purely presentational composition.

A hero is a vertical stack with a display-weight heading, a comfy-width subhead, a between gap, and a primary CTA. That is *already expressible* today. The meta-component just captures the recipe so it's reused exactly instead of reinvented per-generation. Fewest lines, no grammar change.

### Why a shared vocabulary for both paths?

Two consumers, one source of truth:

1. **Mock generator** calls the builders directly → deterministic, instant, offline demo quality. The mock becomes a faithful preview of what the live model is taught to produce.
2. **Live system prompt** references the same builders as a taught *Component vocabulary* — concrete JSON shapes the model should compose with, not prose rules it ignores.

This closes the loop: the offline demo previews the live output because both speak the same component language.

## The vocabulary

Each builder takes the data it needs and returns a designed `NodeKind`. Design tokens are fixed inside the builder (the model/mock can't mis-scale a hero).

| Builder | Role | Composes |
|---------|------|----------|
| `heroSection(tagline, headline, subhead?, cta?)` | Page hero | display heading + comfy subhead + primary CTA, centered, between gap |
| `featureCard(title, body)` | Feature tile | bold title + snug body, within gap |
| `featureGrid(features)` | Feature row | NGrid c3 of featureCards |
| `pricingTier(name, price, period, features, cta, popular?)` | Pricing tile | bold name + display price + feature list + CTA; popular gets emphasis |
| `ctaBanner(headline, subhead?, cta?)` | Conversion band | tinted bg + centered headline + CTA |
| `testimonialCard(quote, author, role)` | Social proof | body quote + medium author + ink role |
| `section(eyebrow?, heading?, body?, kids?)` | Generic vertical rhythm | the between-gap wrapper most sections share |

These seven cover every recipe in `recipes.ts` (landing, pricing, feature grid, newsletter, testimonials) and the mock's dynamic builder.

## How the live model uses it

A new *Component vocabulary* section in the system prompt lists each meta-component as a concrete JSON shape (not prose). The model is instructed: *"Compose pages from these sections. Prefer a heroSection at root top, featureGrid for capabilities, pricingTier rows for pricing, ctaBanner to close."* The quality gates already in the prompt (contrast, consistency, hierarchy, spacing, a11y) become enforceable because the vocabulary bakes most of them in.

## Risks / trade-offs

- **Risk:** too many fixed builders → rigid, samey pages. *Mitigation:* builders accept content args (copy, feature count, popular flag) so output varies with the prompt; the mock already extracts entities to feed them.
- **Risk:** the live model ignores the vocabulary section. *Mitigation:* the vocabulary is demonstrated as concrete JSON (shapes the parser already accepts), not abstract rules — models imitate concrete shapes far more reliably than they follow prose.
- **Risk:** design tastes change and builders hardcode tokens. *Mitigation:* tokens live in one builder file; retuning spacing/scale is a single-file edit, not a grammar migration.
