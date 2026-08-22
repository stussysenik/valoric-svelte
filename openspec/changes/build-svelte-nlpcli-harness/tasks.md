# Tasks — Build Svelte NLP/CLI Harness

Dependencies: contract tests → CLI adapter → explicit-write flow → docs/release.

## Phase 1 — Contract tests

- [ ] Add fixtures and failing tests for `generate`, `validate`, and `emit` result envelopes.
- [ ] Test parser refusal mapping, offline default, missing configuration, and overwrite refusal.

**Verify:** focused Vitest suite fails for the intended missing CLI behavior.

## Phase 2 — Thin local CLI

- [ ] Add command parsing and Node-only adapters around the existing generator, parser, serializer, and
  Svelte/HTML emitters.
- [ ] Keep the provider default offline/mock; reject unknown flags and targets.

**Verify:** focused suite green; `node <entry> --help` documents all commands.

## Phase 3 — Explicit output safety

- [ ] Implement output paths and `--overwrite` refusal without recursive writes or repository scanning.
- [ ] Add integration tests using temporary directories.

**Verify:** generated output parses/compiles where applicable; existing files remain unchanged without
  the explicit overwrite flag.

## Phase 4 — Package and prove

- [ ] Document installation, offline use, remote-provider configuration, and the safety boundary.
- [ ] Run `npm run verify` plus CLI smoke commands from a clean temporary directory.

**Verify:** all gates green; no browser bundle references Node secrets or CLI modules.
