# Spec: Generative UX

## ADDED Requirements

### Requirement: Prompt panel generates real IR

`PromptPanel.svelte` SHALL call the generator factory on submit and apply the result to the live document.

#### Scenario: offline mock generation succeeds
- GIVEN a prompt describing a landing page
- WHEN the user clicks Generate
- THEN the mock generator builds IR from extracted entities
- AND the document store replaces its root with the generated IR
- AND a `'generate'` log entry with actor `golem` is recorded
- AND the canvas re-fits to show the new content

#### Scenario: live provider used when key present
- GIVEN `VITE_CEREBRAS_API_KEY` is set in the environment
- WHEN the user submits a prompt
- THEN `createDefaultGenerator()` resolves a `CerebrasGenerator`
- AND generation proceeds against the live endpoint

#### Scenario: generation refusal shows error + retry
- GIVEN the provider exhausts its self-correction budget
- WHEN generation fails
- THEN the panel shows the refusal reason from `GenerationError`
- AND the user can retry

#### Scenario: empty prompt does not submit
- GIVEN the prompt field is blank or whitespace
- WHEN the user clicks Generate
- THEN nothing happens (guard clause)

### Requirement: Recipe chips seed the prompt

`PromptPanel.svelte` SHALL render recipe chips from `src/lib/ai/recipes.ts`. Clicking a chip sets the prompt text to a structured starting point.

#### Scenario: clicking a recipe fills the prompt
- GIVEN the prompt panel is visible
- WHEN the user clicks the "Pricing page" chip
- THEN the prompt textarea contains a pricing-page prompt template

### Requirement: Activity Panel renders the contextual log

`ActivityPanel.svelte` SHALL subscribe to `log.ts` and render entries newest-first, each showing actor, op, summary, and time.

#### Scenario: log shows entries in reverse chronological order
- GIVEN three log entries exist (add, edit, generate)
- WHEN the Activity Panel renders
- THEN the newest entry appears first

#### Scenario: actor icon distinguishes human from golem
- GIVEN a mix of human and golem entries
- WHEN rendered
- THEN each entry shows an icon/label reflecting its actor

### Requirement: Generation is undoable

Generating SHALL be reversible via the existing event-log replay (undo = replay up to N).

#### Scenario: undo reverts a generation
- GIVEN the user generated a page
- WHEN they trigger undo
- THEN the document reverts to its pre-generation state
