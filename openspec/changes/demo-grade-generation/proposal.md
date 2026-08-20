# Change: Demo-Grade Generation

## Why

The Cerebras backend is complete and the key is live. The AI plumbing works. But the *pages it generates* don't look good enough to sell — and generation quality is the whole product loop: a stranger prompts, a page appears, and that moment either earns the payment gate or it doesn't.

Two facts pin the problem down:

1. **The offline mock is what a first-time visitor sees in the demo moment** (zero friction, no key, no signup). Today `buildDynamicLanding` emits flat primitives: product name + tagline as plain text, and every feature card says *"Built-in, ready to use, easy to customize."* Zero style tokens. It reads as a wireframe, not a product. The demo→sell moment dies here.

2. **The live model has no component vocabulary.** The system prompt teaches the IR grammar (stack, text, grid, style tokens) but layout/design knowledge only exists as prose: *"use between gap between sections."* The model ignores prose. It needs a concrete lexicon of designed fragments — hero band, feature card, pricing tier, CTA banner — to compose with. Right now it stacks primitives and hopes.

The root cause is the same in both paths: **design knowledge lives in no shared, executable form.** It's either missing (mock) or unenforced (prompt).

## What Changes

Introduce a **meta-component vocabulary** — typed builder functions that compose existing IR primitives with real design baked in (scale, weight, spacing, hierarchy, semantic color). Meta-components are *not* new IR node kinds; the closed algebra stays closed. They are a pure design layer on top.

One vocabulary, two consumers:

- **Offline mock** (`mock-generator.ts`) uses the builders → every generated page is composed of hero/feature/pricing/CTA fragments that look designed by construction. Demo quality jumps overnight.
- **Live system prompt** (`system-prompts.ts`) adds a *Component vocabulary* section teaching the live model these exact fragments as its composition lexicon → the model stops stacking primitives and starts composing designed sections.

Net: a stranger types a prompt, gets a page that looks like a product, and the payment gate in front of that moment converts.

## Non-goals

- New IR node kinds. Meta-components compose existing primitives; the closed algebra does not change.
- Brownfield iteration. Greenfield demo quality is the wedge; iteration comes after the loop proves itself.
- Streaming, multi-turn chat, or a full design-system token pipeline. Out of scope.
- Payment-gate implementation itself. This change makes the moment *worth* paying for; the gate is the next change.

## Capabilities

- A prompt produces a page whose sections look designed — hero, features, pricing, CTA — not stacked primitives
- The same design knowledge powers offline (mock) and live (Cerebras) generation from one source of truth
- Generated pages use a consistent type scale, spacing rhythm, and semantic color by construction
- The live model composes with a taught component lexicon instead of guessing at layout

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| `src/lib/ai/meta-components.ts` (new) | 0 | ~160 LOC | hero/featureCard/pricingTier/ctaBanner/section/testimonial builders |
| `src/lib/ai/mock-generator.ts` | 139 | ~90 LOC | swap flat primitives for meta-component composition (net fewer lines) |
| `src/lib/ai/system-prompts.ts` | 200 | ~250 LOC | +Component vocabulary section teaching the lexicon |
| `src/lib/ai/meta-components.test.ts` (new) | 0 | ~70 LOC | builders produce IR that passes both parser gates |
| **Total** | — | **~570 LOC** | No new IR kinds, no emit-layer changes |
