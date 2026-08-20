# Change: Build Generation Seam

## Why

The prompt→IR path is wired and live: `PromptPanel.svelte` → `createDefaultGenerator()` → `document.load`, recording a `'generate'` entry (actor `golem`) in `log.ts`. The factory (`factory.ts`) resolves offline `MockGenerator` by default, live `CerebrasGenerator` when a key is set. Recipes and `ActivityPanel` done — see Supersedes.

But the *output* is flat, for one shared root cause: **design knowledge lives in no executable form.** The mock (`mock-generator.ts`) composes raw primitives — every feature card body is the literal *"Built-in, ready to use, easy to customize."* The live prompt (`system-prompts.ts`) teaches IR grammar but expresses layout only as prose the model ignores. The demo→sell moment dies here.

## What Changes

- **`src/lib/ai/meta-components.ts`** (new): typed builders (`heroSection`, `featureCard`, `featureGrid`, `pricingTier`, `ctaBanner`, `testimonialCard`, `section`) composing `NodeKind` variants with design baked in (step, weight, gap, measure, color, radius, border). Closed algebra unchanged — see `define-microkernel`.
- **One vocabulary, two consumers.** Mock calls builders directly (offline quality jumps); live prompt teaches them as a concrete *Component vocabulary* (JSON shapes, not prose).
- **Refactor `mock-generator.ts`** to compose from builders; drop flat helpers and the static feature-card body. Entity extraction still feeds content.
- **`system-prompts.ts`** gains the *Component vocabulary* section.
- **`meta-components.test.ts`** (new): every builder passes both parser gates; tokens applied (hero headline step > body step; popular tier carries emphasis).

Wiring, recipes, golem actor, and activity log exist (see Supersedes); this makes it *demo-grade*.

## Capabilities

- A prompt produces a page whose sections look designed — hero, features, pricing, CTA — not stacked primitives
- One vocabulary powers offline (mock) and live (Cerebras), with consistent type scale, spacing, and color by construction
- The live model composes with a taught lexicon instead of guessing at layout
- Builders are unit-tested against the parser

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| `src/lib/ai/meta-components.ts` | 0 | ~160 | new — 7 builders over existing `NodeKind`s |
| `src/lib/ai/meta-components.test.ts` | 0 | ~70 | new — parser-gate + hierarchy assertions |
| `src/lib/ai/mock-generator.ts` | 138 | ~90 | compose builders, drop flat helpers |
| `src/lib/ai/system-prompts.ts` | 199 | ~250 | +Component vocabulary (concrete JSON shapes) |
| `recipes.ts`, `PromptPanel`, `ActivityPanel`, `log.ts` | 235 | 235 | exist unchanged — context |
| **Total delta** | — | **~320 LOC net new** | no new IR kinds, no emit-layer changes |

## Non-goals

- Payment gate / billing (`define-business-model`, `build-gui-system`).
- New `NodeKind` variants — the closed algebra is law (`define-microkernel`); meta-components compose.
- Brownfield iteration / multi-turn chat — greenfield demo quality is the wedge.
- Streaming display — whole-document generation only.
- Emit targets beyond live preview (SVG/PNG are emit-layer work, `ir-and-codegen.md`).

## Supersedes / aligns

- **Supersedes `demo-grade-generation`** (incorporates its design; builds its unchecked code — authoritative here) and **`prompt-to-ir`** (already landed via `generative-ux-and-activity-log`).
- **Aligns with `generative-ux-and-activity-log`** — recipes, PromptPanel wiring, golem actor, ActivityPanel done; builds on top, never duplicating.
- **Defers to `define-microkernel`** (closed-algebra law) and **`define-build-focus`** (AI generator = shipping unit 3).
