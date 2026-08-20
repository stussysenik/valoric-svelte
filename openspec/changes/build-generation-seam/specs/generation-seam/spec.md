# Spec: Generation Seam

The end-to-end AI generation seam: prompt → generator → IR → document → activity log, plus the
meta-component vocabulary that makes generation demo-grade. This change owns the vocabulary and its
two consumers; the prompt→IR wiring, recipes, golem actor, and activity log are landed context (see
`generative-ux-and-activity-log`). Authoritative over the superseded `demo-grade-generation` and
`prompt-to-ir`. The closed-algebra law is `define-microkernel`'s, not restated here.

## ADDED Requirements

### Requirement: Meta-component vocabulary exists

There SHALL be a `src/lib/ai/meta-components.ts` module exporting typed builder functions, each
composing existing IR primitives (`NStack`, `NGrid`, `NText`, `NButton`) with design tokens (step,
weight, gap, measure, semantic color, radius, border) baked in. No new `NodeKind` discriminants are
introduced — the closed algebra (`ir.ts:140`) is law.

#### Scenario: heroSection composes existing primitives
- **WHEN** `heroSection('Tagline', 'Headline', 'Subhead', 'Get Started')` is called
- **THEN** it returns a single `NStack` (dir `dv`, gap `between`) of `NText`/`NButton` nodes
- **AND** the headline carries a display step and bold weight
- **AND** no new IR node kind is required to render it

#### Scenario: every builder returns IR that passes both parser gates
- **WHEN** any meta-component builder is called with valid args
- **THEN** `parseApp(serializeApp(app))` (builder output placed at `root`) returns `{ ok: true }`
- **AND** the IR uses only existing node kinds and existing style tokens

#### Scenario: featureGrid adapts column count
- **WHEN** `featureGrid` receives fewer than 3 features
- **THEN** it renders an `NGrid` with `cols` `c2`
- **WHEN** it receives 3 or more
- **THEN** it renders `cols` `c3`

#### Scenario: pricingTier bakes in hierarchy + emphasis
- **WHEN** `pricingTier('Pro', '$29', '/mo', ['A', 'B'], 'Start', true)` is called
- **THEN** the price text carries a larger step than the name
- **AND** the popular flag adds emphasis (background or border)
- **AND** a CTA button is the last child

### Requirement: Offline mock composes meta-components

`mock-generator.ts` SHALL compose generated pages from the meta-component builders instead of raw
`textNode`/`buttonNode` primitives. Entity extraction (`extract.ts`) still feeds content into the
builders. This is the demo-quality jump for the zero-friction offline path.

#### Scenario: mock landing page uses hero + featureGrid
- **GIVEN** a prompt describing a product with features
- **WHEN** `generate` runs on the mock
- **THEN** the root contains a `heroSection` at the top
- **AND** a `featureGrid` of `featureCard` tiles follows
- **AND** no feature card body is the literal string "Built-in, ready to use, easy to customize."

#### Scenario: mock generation stays deterministic and offline
- **WHEN** `generate` runs without a network
- **THEN** it returns `fromCache: true` and `attempts: 1`
- **AND** the result passes both parser gates

### Requirement: Live system prompt teaches the component vocabulary

`system-prompts.ts` SHALL add a *Component vocabulary* section that presents the meta-components as
concrete JSON shapes the model should compose with, instructing the model to prefer them over raw
primitive stacks. All existing rules and quality gates stay intact.

#### Scenario: vocabulary is concrete JSON, not prose
- **WHEN** the system prompt is read
- **THEN** it includes at least one example JSON shape for a hero and one for a pricing tier
- **AND** the shapes use only node kinds and style tokens the parser already accepts

#### Scenario: vocabulary references the same builders the mock uses
- **WHEN** a hero shape in the prompt is compared to `heroSection(...)` output
- **THEN** they are structurally consistent (same node kinds, same token choices for the same role)

### Requirement: Meta-components are unit-tested

There SHALL be a `src/lib/ai/meta-components.test.ts` verifying every builder produces IR that passes
both parser gates and that design tokens are correctly applied.

#### Scenario: test proves a hero has display-scale heading
- **WHEN** the hero test runs
- **THEN** it asserts the headline node's `style.step` ranks above the subhead's `style.step`
- **AND** the serialized output passes `parseApp`

#### Scenario: test proves popular emphasis and grid adaptivity
- **WHEN** the pricing test runs
- **THEN** it asserts the popular tier carries emphasis
- **WHEN** the grid test runs
- **THEN** it asserts `c2` below 3 features and `c3` at 3+

## MODIFIED Requirements

### Requirement: Generation records a golem actor entry (landed context)

The prompt→IR path (`PromptPanel.svelte` → `createDefaultGenerator()` → `document.load` → `record`) is
already wired. A successful generation SHALL record a `'generate'` entry with actor `golem` in
`log.ts`, visible in `ActivityPanel.svelte`. Generation SHALL remain undoable via event-log replay.

#### Scenario: a generate is logged and reversible
- **GIVEN** the user generated a page
- **WHEN** the Activity Panel renders
- **THEN** a `golem`/`generate` entry appears (newest-first)
- **WHEN** the user triggers undo
- **THEN** the document reverts to its pre-generation state

#### Scenario: live provider used when key present
- **GIVEN** `VITE_CEREBRAS_API_KEY` is set
- **WHEN** the user submits a prompt
- **THEN** `createDefaultGenerator()` resolves a `CerebrasGenerator`
- **AND** generation proceeds against the live endpoint

#### Scenario: refusal shows error + retry
- **GIVEN** the provider exhausts its self-correction budget
- **WHEN** generation fails
- **THEN** the panel shows the refusal reason from `GenerationError`
- **AND** the user can retry
