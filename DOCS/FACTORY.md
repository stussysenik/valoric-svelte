# Factory Model — Valoric Svelte

How Valoric Svelte is built. Read this to operate the system, audit it, or pick
it up cold.

`CLAUDE.md` is the law — what must be true. `specs/` are the fission-ai
decision docs. `openspec/changes/` are the implementation specs. This file is
the mechanism — how the law is executed and how to verify it was.

## Roles

| Role | Scope |
|------|-------|
| **Scholar** | Study reference code, tools, papers → write entries in `DOCS/READINGS.md`. No opinions without a source. No spec text. No implementation. |
| **Teacher** | Brainstorm → converge → write ONE spec as an OpenSpec change. Zero implementation code. Every non-obvious claim cites a READINGS entry. |
| **Student** | Implement exactly one approved spec. If the spec is ambiguous, stop and flag it. Never improvise around a spec. |

## Loop

1. Identify session type (Scholar / Teacher / Student).
2. Read this file, then `./status.sh` + `./tasks/dispatcher.sh` to confirm next action.
3. Run `npm run verify` (or `./verify.sh --quick`) if editing.
4. Read `openspec/changes/` for active work, or `CLAUDE.md` for project shape.
5. Work the session type to completion.
6. Append one line to `tasks/session.log`.
7. Run `./status.sh` to confirm the board reflects reality.

## Records

| Record | Path | Purpose |
|--------|------|---------|
| The law | `CLAUDE.md` | Canonical product, session protocol, gates, stack. |
| Decision docs | `specs/` | Fission-ai product/architecture specs. |
| Factory | `DOCS/FACTORY.md` | This file. Roles, loop, records. |
| Readings | `DOCS/READINGS.md` | Scholar evidence ledger. |
| Decisions | `DOCS/DECISIONS.md` | Decision ledger. |
| Session log | `tasks/session.log` | Append-only thought-trace. One line per session. |
| OpenSpec changes | `openspec/changes/` | Active specs. One directory per change. |
| Instruments | `status.sh`, `verify.sh` | Derived board and cumulative gate. |
| Machine state | `tasks/state.json` | Wave, change, gates, next, parked. |
| Dispatcher | `tasks/dispatcher.sh` | Reads state.json, prints next actionable item. |

## Trace

Append one line to `tasks/session.log` at session end:

```
YYYY-MM-DDThh:mm+TZ ROLE summary of what happened
```

## Gates

- `./status.sh` — derived board from `tasks/state.json`.
- `./verify.sh --quick` — vet + build. Done-claim requires full run.
- `./tasks/dispatcher.sh` — reads state.json, confirms what to work on.
- Every gate prints what it did NOT prove. A green run is a claim about exactly
  the listed layers, nothing more.

## Continue Protocol

1. Read `tasks/state.json`.
2. Run `./tasks/dispatcher.sh`.
3. Run `./status.sh`.

After any work:
- Update `tasks/state.json`.
- Append one line to `tasks/session.log`.
- Run `npm run verify` if applicable.
- Run `./status.sh` to confirm.
