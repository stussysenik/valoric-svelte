# Tasks — Project Save/Load

Phase dependencies: P1 → P2 → P3.

## Phase 1 — Persistence Layer
- [ ] Read existing `src/lib/stores/project-store.ts` — understand current shape
- [ ] Implement `saveProject(name: string, app: App)` — serialize to localStorage with `{ id, name, savedAt, app }`
- [ ] Implement `listProjects()` — read all saved projects from localStorage, sort by `savedAt` desc
- [ ] Implement `loadProject(id: string)` — retrieve and deserialize
- [ ] Implement `deleteProject(id: string)` — remove from localStorage
- [ ] Add a `projects` store (readable list) that re-reads on every mutation

## Phase 2 — Dashboard Project List
- [ ] Refactor `DashboardPage.svelte` to subscribe to the `projects` store
- [ ] Render each project as a card: name, last-modified date, node count
- [ ] Wire "Open" button → load project into `document` store → navigate to editor
- [ ] Wire "Delete" button → confirm → remove from list
- [ ] Empty state: "No projects yet. Create one in the Editor."

## Phase 3 — Editor Save Flow
- [ ] Wire the existing "Save" button in `EditorPage.svelte` to `saveProject`
- [ ] Prompt for project name on first save (inline input or modal), re-use name on subsequent saves
- [ ] Show saved confirmation (toast already exists in `ui-store.ts`)
- [ ] Verify: save → dashboard shows project → load → editor has correct IR

## Verification
- `npx svelte-check` → 0 errors
- `npx vitest run` → all pass
- Manual: create nodes → save as "Test Project" → reload page → dashboard shows "Test Project" → open → nodes restored
- Manual: delete project → removed from dashboard and localStorage
