# Spec 01: Microkernel Architecture

**Status:** ACTIVE
**Source:** `src/lib/core/ir.ts`, `parse.ts`, `fold.ts`, `emit.ts`, `eval.ts`, `events.ts`

## Context

Valoric's core is a typed intermediate representation (IR) that turns node graphs into product code. The architecture is a faithful port of a prior Hx/Dart kernel. The entire app state is a pure fold over an event log; the UI is a pure projection of the IR.

## The Core Formula

```
state = fold(events)      ← pure, deterministic, replayable
UI = emit(state)           ← IR → RenderedNode (exhaustive projection)
```

## Pipeline

```
Source (template / prompt / import)
   │
   ▼
PARSE  →  App (IR: cells, edges, root NodeKind)
   │
   ├─ FOLD    — fold(events, app) → FoldState
   ├─ EVAL    — evalExpr(expr, rt) → Val (expression evaluation)
   ├─ EMIT    — emitNode(node, state) → RenderedNode (IR → UI descriptor)
   └─ SERIALIZE — app → canonical JSON
```

## The IR (Closed Algebra)

The IR is a set of discriminated unions with exhaustive switches. Adding a case breaks the compiler — that exhaustiveness is the safety mechanism.

| Category | Types |
|----------|-------|
| **Identity** | `NodeId`, `CellId` (validated at parse: `^[a-z][a-z0-9-]{0,63}$`) |
| **Word enums** | `Dir`, `Cols`, `SpaceRank`, `Ord`, `Bin`, `Slot`, `Gate` |
| **Payload unions** | `Ty` (TInt/TFloat/TStr/TBool/TList/TRec), `Expr`, `Val`, `Fn`, `ActionData`, `NodeKind`, `Source` |
| **Document** | `App { v, cells[], edges[], root, clock? }` |

**NodeKind variants:** NStack, NText, NButton, NInput, NEach, NImg, NScreen, NGrid, NCheckout, NPath, NSurface

## The Fold

```
fold(events, app):
  1. Seed cells from app.cells (init or zero)
  2. Apply each event in order: key→cell update, pointer→action, struct→node change
  3. Return FoldState { app, cells, slots, head }
```

**Properties:**
- Same events → same state (deterministic)
- `replay(shuffle(events)) == replay(events)` (convergence — the CRDT property)
- Undo = `replay(events.upTo(n))` (a read of the log, not a stack)

## The Emit

`emitNode(node, state, selectedId, nodeId)` → `RenderedNode { kind, tag, props, children, style, classes }`

Exhaustive switch over NodeKind. Each variant maps to a DOM descriptor with:
- Layout (flex direction, gap from SpaceRank)
- Selection state (border highlight)
- Cell resolution (text starting with `$` resolves from state.cells)

## The Event Log

```
ValoricEvent { i: number, t: number, w: Writer, k: EventKind, p: unknown }
Writer = 'human' | 'golem' | 'import'
EventKind = 'key' | 'pointer' | 'struct' | 'mark' | 'accept' | 'reject'
```

Append-only. Every mutation goes through `dispatch()`. The history store derives `fold(events, doc)` reactively.

## Decision

The microkernel is the moat. It stays. All future work builds on top of it — never bypassing the IR, never mutating state outside the fold.

## Implications

- Adding a new node kind requires: IR type + parse case + emit case + (optional) eval case. The compiler enforces completeness.
- The canvas is ONE renderer of the IR. The Three.js viewport is ANOTHER. The codegen emit is a THIRD. All read from the same IR.
- Collaboration (CRDTs) operates on the event log + IR, not on the DOM.
