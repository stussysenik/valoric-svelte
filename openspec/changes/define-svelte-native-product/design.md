# Design: Svelte-Native Product Doctrine

## Locked vision — 2026-08-23

> **Valoric is the trusted local-first workbench for turning intent into Svelte frontends that remain
> understandable, editable, and owned as models improve.**

We win trust through a boring promise: generated work is validated, visible, exportable, and reversible.
We do not need to be endorsed by Svelte to act like a good Svelte ecosystem citizen: use Svelte's normal
project structure, emit readable source, stay offline-capable, and make no cloud lock-in claim.

## Levels-style operating constraints

1. Ship one useful loop in a weekend; hide every unfinished enterprise surface.
2. Charge from day one for durable value. Do not charge per model call.
3. The builder uses it on real Svelte pages and handles support directly.
4. Publish progress and revenue-learning evidence; automate repeated work only after it repeats.
5. Keep infrastructure boring and costs near zero until demand proves otherwise.

This is informed by Pieter Levels' own advice to charge early, ship quickly, support customers directly,
and build in public; it is an operating pattern, not a requirement to copy his technology choices.

## Product ladder

| Now: one-person product | Later only when demanded |
|---|---|
| Prompt → valid Svelte landing page | Team collaboration / review |
| Visual correction + responsive preview | Existing-codebase import and safe patches |
| Export/download + local project retention | Hosted deployment / custom domains |
| Simple paid unlock for saved/exported projects | Organization, seats, SSO, compliance |

## Success signal

The decisive signal is not traffic: an independent Svelte developer creates a page, runs or exports it,
and pays to retain or keep revising that project. Five such payments or direct payment attempts are the
threshold for expanding the product.
