# Change: Define Svelte-Native Product

## Why

The prior product direction mixes enterprise collaboration, a visual builder, managed hosting, and a
consultancy offer. None is narrow enough to launch tomorrow or to earn trust from the Svelte community.
Prompt generation alone is commodity capability; Valoric needs a durable, inspectable boundary between
models and a customer's frontend.

## What Changes

This change establishes the product thesis: **Valoric is the local-first, model-native workbench for
shipping Svelte frontends that customers can inspect, edit, run, and own.**

The first paid job is deliberately narrow: create a responsive Svelte landing page from an intent,
inspect it visually, export/run the resulting code, and retain the project for later revision. The
visual canvas is a correction surface; the typed IR and emitted Svelte are the product contract.

## Capabilities

- Model-agnostic prompt/import → validated IR → visual preview → owned Svelte/HTML output.
- A local CLI harness that makes the same workflow available inside a developer's project.
- A direct self-serve payment boundary around durable use, not individual prompts.

## Footprint Estimate

| Change | Scope | Purpose |
|---|---:|---|
| `launch-svelte-native-mvp` | ~10 files / 450 LOC | Tomorrow's honest, self-serve product slice |
| `build-svelte-nlpcli-harness` | ~8 files / 550 LOC | Trusted developer workflow after launch |
| Existing canvas/generation work | in progress | Product proof, not a separate source of truth |

## Non-goals

- Official Svelte endorsement, which is an external outcome earned through utility and trust.
- A general multi-language agency, all-framework code generator, or full enterprise platform.
- Collaboration, custom-domain hosting, accounts, billing automation, and codebase mutation before the
  narrow Svelte loop is proven.

## Supersedes / aligns

- Supersedes the go-to-market path in `launch-founding-frontend-systems`: launch self-serve and
  revenue-first, not as a consultancy.
- Aligns with the microkernel: IR is canonical and Svelte is the primary current emit target.
