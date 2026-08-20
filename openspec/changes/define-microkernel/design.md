# Design: Define Microkernel

## The problem restated

The kernel is the moat, but "the kernel" has four independent descriptions that have drifted: the spec
(01), the pattern (ir-and-codegen.md), the CLAUDE.md summary, and the source itself. A new reader — human or
agent — cannot tell which is authoritative. The cost shows up as duplicated decisions (the pipeline drawn
three times) and as ambiguity about whether the IR is "the types in ir.ts" or "the types plus the fold plus
the emit."

## The core decision — one definition, the rest are pointers

This change makes **this document the single definition** of the microkernel. Everything else — spec 01,
the pattern, CLAUDE.md's summary section — becomes a forward pointer here. The source of truth for *behavior*
remains `src/lib/core/*` (tests prove it); the source of truth for *what the kernel is and why* is this doc.

This is the "one truth" move the product spec asked for, applied to the kernel.

## The five laws (the contract)

These five statements are load-bearing. Every other change in the system is checked against them:

1. **IR is the source of truth.** UI is a projection, never the reverse. You cannot edit the rendered output
   and have it flow back to the IR — there is no reverse emit.
2. **All mutation is append-only.** State is never mutated in place. Every change is a `ValoricEvent`
   appended to the log and applied through `fold()`.
3. **fold is pure, deterministic, convergent.** `fold(events)` → same state for the same events regardless of
   order. This is the property that makes multiplayer convergence possible (built in `build-collaboration`).
4. **Emit is exhaustive.** `emitNode` switches over `NodeKind` exhaustively. Adding a variant breaks the
   compiler until every target handles it. This is the safety mechanism.
5. **Undo is a read.** There is no undo stack. Undo = `fold(events.upTo(n))`. The log is the history.

## The closed algebra and why it stays closed

The IR is a set of discriminated unions (`NodeKind`, `Ty`, `Expr`, `Val`, `Fn`, `ActionData`, `Source`).
The rule: **composition over extension.** New *behavior* is a new builder over existing kinds (see
`build-generation-seam` meta-components) or a new *fold/emit* over existing kinds — not a new `NodeKind`
variant. A new variant is allowed only when the thing being modeled cannot be expressed as composition of
existing kinds, because a variant forces a parser change + an emit change in every target.

This is why meta-components in `build-generation-seam` compose existing primitives instead of adding
`NHero`/`NPricingCard`: the algebra stays closed, every emitter keeps working, the parser needs no change.

## The pipeline, definitively

```
Source (template / prompt / import)
   │
   ▼
PARSE  →  App (IR: cells[], edges[], root: NodeKind, clock?)
   │
   ├─ FOLD    — fold(events, app) → FoldState { app, cells, slots, head }
   ├─ EVAL    — evalExpr(expr, rt) → Val          (live preview)
   ├─ EMIT    — emitNode(node, state) → RenderedNode { kind, tag, props, children, style, classes }
   └─ SERIALIZE — app → canonical JSON            (save/load, sync)
```

- **PARSE** is the only way IR is born from the outside (text, prompt, imported file). See `build-generation-seam`
  for the prompt→IR path.
- **FOLD** is the only way state changes. See `build-collaboration` for folding concurrent events.
- **EMIT** is the only way the IR becomes visible. The canvas (`build-canvas-editor`), the live preview, and
  every codegen target are all emits.
- **EVAL** is the only way expressions are interpreted; it powers live preview.
- **SERIALIZE** is the only canonical form for persistence and sync.

## NodeKind — the current algebra

`NStack, NText, NButton, NInput, NEach, NImg, NScreen, NGrid, NCheckout, NPath, NSurface`

These are the closed set. Adding one follows the extension rule above and requires a parser case + an emit
case (in every target) + optionally an eval case. The compiler enforces it.

## Risks / trade-offs

- **Risk:** "one truth" decays back into many as new agents edit the old docs without updating this one.
  *Mitigation:* this proposal's "Supersedes / aligns" section names the documents that must point here; a
  change that touches the kernel updates this doc first.
- **Risk:** the closed algebra is too restrictive and forces awkward composition. *Mitigation:* the
  extension rule has an explicit escape hatch — a new variant is permitted when the concept can't be
  expressed as composition, judged against the "forces a parser + every-emit change" cost.
- **Risk:** this doc drifts from `src/lib/core/*`. *Mitigation:* the kernel has tests; a change that
  contradicts this doc but passes tests means the doc is stale, not the code.
