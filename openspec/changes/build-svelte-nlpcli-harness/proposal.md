# Change: Build Svelte NLP/CLI Harness

## Why

The browser demo proves the IR, but developer trust in the Svelte ecosystem requires a normal local
workflow. A model harness must be model-agnostic, deterministic at its boundary, and safe: it proposes
validated Svelte changes; it does not silently rewrite a repository.

## What Changes

- Add a Node CLI package with explicit `generate`, `validate`, and `emit` commands over the existing
  prompt → IR → Svelte pipeline.
- Define stable JSON input/output envelopes, provider selection, and refusal/error semantics before
  implementation.
- Default to offline/mock generation; remote providers are opt-in and read secrets only in Node, never
  from a browser bundle.
- Write output only to an explicit path and require an explicit overwrite flag.

## Capabilities

- `valoric generate --prompt <text> --out <path>` creates a validated Svelte artifact.
- `valoric validate <document>` checks the canonical document at the parser boundary.
- `valoric emit <document> --target svelte|html` produces deterministic output.

## Footprint Estimate

| Area | Target |
|---|---:|
| CLI entry + command parsing | ~180 LOC |
| Contract/schema adapters | ~150 LOC |
| Tests and fixtures | ~220 LOC |
| Package/docs wiring | ~80 LOC |
| **Total** | **~630 LOC** |

## Non-goals

- Parsing or modifying arbitrary existing Svelte code in v1.
- A generic shell agent with filesystem/network permissions.
- Shipping a remote-provider secret inside the Vite client.

## Supersedes / aligns

- Aligns with `define-svelte-native-product`; follows the existing generator factory and parse boundary.
- Requires the launch loop to show genuine demand before implementation begins.
