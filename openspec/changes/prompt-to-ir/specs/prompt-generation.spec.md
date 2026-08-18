# Specification: Prompt-to-IR Generation

## ADDED Requirements

### Requirement: Generate IR from Natural Language
The system SHALL accept a natural language prompt and apply the generated IR diff to the live document.

#### Scenario: Successful generation
- **WHEN** the user types "Create a pricing section with three tiers" and submits
- **THEN** the system shows a loading state
- **AND** within a reasonable time, an IR diff is generated and applied to the document
- **AND** the canvas updates to reflect the new nodes
- **AND** the event log records the generation as append-only events

#### Scenario: Generation failure
- **WHEN** the AI generator fails (network error, invalid output)
- **THEN** an error message is displayed in the prompt panel
- **AND** a retry button is offered
- **AND** the document is unchanged

---

### Requirement: Recipe Templates
The system SHALL provide pre-built recipe templates that pre-fill the prompt.

#### Scenario: Select a recipe
- **WHEN** the user clicks the "Birthday card" recipe chip
- **THEN** the prompt input is filled with a structured prompt for generating a birthday card UI
- **AND** the user can edit the prompt before submitting

#### Scenario: Recipes are visible
- **WHEN** the PromptPanel renders
- **THEN** recipe chips are displayed above the prompt input
- **AND** each chip shows a label and icon

---

### Requirement: Undo Generation
The system SHALL allow the user to undo the last AI generation.

#### Scenario: Undo after generation
- **WHEN** the user has generated content AND clicks "Undo"
- **THEN** the document reverts to the state before the generation
- **AND** the canvas reflects the reverted state
- **AND** the undo is a first-class read of the event log (not a patch-around)
