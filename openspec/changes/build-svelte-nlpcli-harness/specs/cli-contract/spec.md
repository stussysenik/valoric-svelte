## ADDED Requirements

### Requirement: Explicit and safe CLI writes

The CLI SHALL write only to an explicit caller-provided output path and SHALL refuse to replace an
existing file unless `--overwrite` is supplied.

#### Scenario: Existing output is protected

- **WHEN** `valoric emit` targets an existing path without `--overwrite`
- **THEN** it returns an `IO` error envelope
- **AND** the existing file remains unchanged.

### Requirement: Validated Svelte generation

The CLI SHALL validate generated documents through the canonical parser before emitting Svelte or HTML.

#### Scenario: Offline generation

- **WHEN** a user runs `valoric generate` without a provider option
- **THEN** it uses the offline generator and returns a validated artifact
- **AND** the emitted result comes from the same canonical IR document.
