# Change: Project Save/Load

## Why

"The projects should be saved" — this is a core expectation. Right now the
document lives only in memory (a Svelte store). Refresh the page and it's gone.
The asset graph (`Organization → Project → Graph → Output`) requires projects
to be persistable, loadable, and listable. This change implements the
local-first persistence layer: save IR documents to localStorage (and later
IndexedDB), list them on the Dashboard, and load them into the editor.

## What Changes

- A **project persistence layer** (`src/lib/stores/project-store.ts` already
  exists — verify and extend) that serializes IR documents to localStorage.
- **Save** action in the editor (already stubbed) — writes the current IR
  document with a name, timestamp, and id.
- **Dashboard page** (`DashboardPage.svelte`) renders the list of saved
  projects — name, last-modified, thumbnail/preview, tap to load.
- **Load** action — tapping a project in the dashboard opens it in the editor,
  replacing the in-memory document.
- **Delete** action — remove a saved project.

## Capabilities

- Save the current IR document as a named project
- List all saved projects on the Dashboard
- Load a project into the editor (replaces current document)
- Delete a saved project
- Auto-save on a debounce (optional, v1 can be manual)

## Footprint estimate

| File | Current | Target |
|------|---------|--------|
| `project-store.ts` | ~60 LOC | ~140 LOC (save/load/list/delete + localStorage) |
| `DashboardPage.svelte` | ~100 LOC | ~180 LOC (project list + load/delete actions) |
| `EditorPage.svelte` | ~120 LOC | ~140 LOC (wire real save) |
| `io.ts` | ~80 LOC | ~100 LOC (export/import file helpers) |
| **Total delta** | — | **~400 LOC** |

## Non-goals

- Cloud sync / remote persistence (local-first v1 — localStorage only)
- Multi-tenant project isolation (org scoping — deferred to org management)
- Project versioning / history branches (deferred)
- Thumbnail generation for project list (use a default icon for now)
