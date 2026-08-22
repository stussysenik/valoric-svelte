# Change: Launch Self-Serve Svelte MVP

## Why

Tomorrow's launch must convert a stranger into a user and reveal willingness to pay. The app already has
an offline prompt seam, IR, canvas, preview, and Svelte/HTML emit, but its marketing and billing imply
unavailable B2B infrastructure. This change turns the existing proof into one honest self-serve loop.

## What Changes

- Make the public promise: “Describe a landing page. Edit the structure. Export Svelte you own.”
- Make one primary action enter the generator/editor; keep pricing only if it describes an operational
  unlock. Otherwise use a transparent early-access paid-interest action.
- Add a responsive preview mode only if it can be manually proven before release; do not claim it from
  a static canvas alone.
- Provide an export/run path whose output is clearly labelled Svelte/HTML and tested against the emitter.
- Instrument only local, privacy-preserving funnel events until an analytics provider is explicitly chosen.

## Capabilities

- A visitor reaches a generated, editable Svelte page in under two minutes.
- A creator can see and obtain code without creating an organization or buying a seat.
- A creator who wants durable retention/export sees one clear paid-interest or operational purchase path.

## Footprint Estimate

| Area | Target | Notes |
|---|---:|---|
| Landing/pricing routes | ~180 LOC | One claim, one CTA, remove unsupported tier language |
| Editor preview/export | ~160 LOC | Reuse existing emit and editor seams |
| Tests | ~90 LOC | Emitter and launch-route behavior |
| **Total** | **~430 LOC** | Excludes payment processor and auth integration |

## Non-goals

- Pretending to provide payments without a configured merchant account and verified webhook path.
- Accounts, organizations, team plans, collaboration, hosted publishing, or codebase import.
- A responsive system implemented by separate, divergent page copies.

## Supersedes / aligns

- Supersedes `launch-founding-frontend-systems` as the public launch path.
- Depends on the browser-proven unified canvas from `build-canvas-editor` and the current generation seam.
