# Pattern: Intermediate Representation → Codegen

**This is valoric's core moat.** The app already has it (`src/lib/core/`):
`parse → ir → fold → emit/eval/serialize`. The recon bench confirms this is the
right abstraction — every competitor either lacks it or buries it.

## The pattern

```
Source (text prompt / node graph / imported file)
   │
   ▼
 PARSE  →  IR (typed, platform-agnostic node tree)
               │
               ├─ FOLD     — resolve references, compute derived values
               ├─ STYLE    — attach the presentation/layout contract
               ├─ EVAL     — run/interpret (live preview)
               ├─ EMIT     — render IR → target (Svelte / SVG / HTML / PNG…)
               └─ SERIALIZE — persist IR (JSON) for save/load/version
```

**The IR is the single source of truth.** Everything else is a pure function of
it. This is the same shape as:
- Penpot/Figma's **document model** (nodes + styles + components).
- An SVG editor's **SVG DOM** (geometry + presentation split).
- A compiler's **AST → code generation**.

What makes valoric different: the IR's *emit target is product code*, not just
a picture. That's the differentiation vs paper.design.

## Lessons from the cloned OSS

- **tldraw** (`oss/tldraw`): the shape store is a flat map of `id → shape`, with
  a separate reactive store for camera/selection. *Takeaway:* keep the IR a flat
  id-map, not a deep tree — easier to diff, persist, and sync.
- **onlook** (`oss/onlook`): edits go IR → React code → browser preview, in a
  tight loop. *Takeaway:* the eval step should be near-instant for the preview
  to feel alive (valoric's `eval.ts`).
- **penpot** (`oss/penpot`): components are IR subtrees with override slots.
  *Takeaway:* valoric's templates (`src/lib/templates/`) are exactly this — a
  component master + a set of overridable slots the prompt fills.

## The target emit matrix

| Emit target | Status in valoric | Used by |
|-------------|-------------------|---------|
| Svelte component | ✅ (templates exist) | core product |
| Plain HTML/CSS | derivable from Svelte | sharing/export |
| SVG | ❌ not yet | asset export, icons |
| PNG/PDF | ❌ not yet | design-handoff, social |
| React/Via onlook's model | possible | framework flexibility |

**Next valuable emit target: SVG** (reuses the SVG-tools stack's optimizer) —
it turns any generated page into a shareable/embeddable asset.

## B2B implication

The IR is also the **collaboration unit**. In managed hosting, two people editing
the same graph = two people editing the same IR. CRDTs operate on the IR's
flat id-map (see `collab-model.md`). The IR being small and serializable is
what makes real-time B2B possible.
