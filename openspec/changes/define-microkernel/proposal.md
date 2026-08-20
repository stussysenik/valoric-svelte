# Change: Define Microkernel

## Why

The IR microkernel is the moat, but its definition is scattered. `specs/01-microkernel-architecture.md`,
`references/patterns/ir-and-codegen.md`, the pipeline section of `CLAUDE.md`, and the kernel's own source
(`src/lib/core/{ir,parse,fold,emit,eval,events,serialize}.ts`) each carry part of the truth — and they have
drifted. A node reading all four does not converge on one picture. This change makes **this proposal the
single authoritative statement** of what the kernel is; the other documents become pointers to it.

## What Changes

- **Adopts the core formula as law:** `state = fold(events)`, `UI = emit(state)`. State is never mutated in
  place; every mutation is an append-only event; the UI is a pure projection of the IR.
- **Defines the pipeline** as the canonical sequence: `Source → PARSE → IR → {FOLD, EVAL, EMIT, SERIALIZE}`.
- **Defines the IR as a closed algebra** of discriminated unions with exhaustive switches — the compiler
  enforces completeness, so adding a node kind surfaces every place it must be handled.
- **Defines the fold** as deterministic, replayable, and convergent (the CRDT property): same events in any
  order → same state; undo is a read of the log, not a stack.
- **Defines the event log** as the sole mutation channel (`ValoricEvent`, append-only, dispatched through
  one `dispatch()`).
- **Locates the kernel in source:** `src/lib/core/` — `ir.ts` (types), `parse.ts`, `fold.ts`, `emit.ts`,
  `eval.ts`, `events.ts`, `serialize.ts`.

## Capabilities

- A typed, platform-agnostic IR that turns node graphs into product code
- A pure, deterministic fold over an append-only event log (state = fold(events))
- Exhaustive emit from IR → rendered descriptor (the projection the UI consumes)
- Expression evaluation (`eval`) for live preview
- Canonical serialization for save/load and sync
- Exhaustiveness-checked extension: adding a node kind breaks the compiler until every switch case is handled

## Footprint estimate

| File | Current | Target | Notes |
|------|---------|--------|-------|
| This change | 0 | ~1 proposal + 1 design | Decision doc — no code |
| `src/lib/core/*` | existing | unchanged | Kernel already implements this; this doc just authorizes it |
| **Total delta** | — | **0 LOC** | Decision record only |

## Non-goals

- Implementing the kernel. It already exists and works; this change defines, it does not build.
- CRDT/multiplayer mechanics (see `build-collaboration`).
- New node kinds or emit targets (use the closed-algebra extension rule defined here).
- Codegen to specific targets like SVG/PNG (that's an emit-layer change, not a kernel redefinition).

## Supersedes / aligns

- `specs/01-microkernel-architecture.md` → points here as the authoritative version.
- `references/patterns/ir-and-codegen.md` → becomes recon/engineering reference only; the kernel *definition*
  lives here.
