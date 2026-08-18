# Change: Parse & Serialize Hardening

## Why

The parser and serializer are the boundary — the only place where external data enters the IR. Right now they're full of blind casts (`okAs<T>(value as T)`), default cases that silently pass through unknown types, and `readLitVal` that assumes all arrays are strings. `jsonToEvent` trusts JSON with zero validation.

We're the universal IR for Svelte generation. The boundary should be airtight — parse, don't validate. Every refusal should carry the gate, the path, and the reason. Right now the boundary is a suggestion.

## What Changes

- **Remove `okAs` blind casts** — replace with explicit construction or runtime validation
- **Remove default cases** — exhaustive switches that fail to compile when a variant is added
- **Fix `readLitVal`** — pass expected type instead of assuming `TStr`
- **Validate `jsonToEvent`** — return `Result<ValoricEvent>` with field validation
- **Typed event payloads** — `ValoricEvent` becomes a discriminated union with correlated payloads

## Capabilities

- Parser that refuses invalid data with path + reason
- Serializer that's exhaustive — adding a variant breaks the build
- Event deserialization that validates, not trusts
- No blind casts at the boundary

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `src/lib/core/parse.ts` | ~560 LOC | ~580 LOC (remove okAs, fix readLitVal) |
| `src/lib/core/serialize.ts` | ~120 LOC | ~120 LOC (remove defaults, exhaustive) |
| `src/lib/core/events.ts` | ~35 LOC | ~60 LOC (discriminated union + validation) |
| `src/lib/core/refusal.ts` | ~35 LOC | ~40 LOC (add validation helpers) |
| **Total delta** | — | **~100 LOC** |

## Non-goals

- Schema validation library (zod, etc.) — hand-rolled for now
- Binary serialization (canonical JSON only)
- Backward-compatible migration of existing localStorage data
