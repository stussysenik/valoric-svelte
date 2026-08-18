// Project context store — tracks the active project, graph, and output.
// Bridges the asset-graph store with the editor UI.

import { writable, derived } from 'svelte/store'
import { assetGraph } from './asset-graph.js'

export interface ProjectContext {
  projectId: string | null
  graphId: string | null
  outputId: string | null
}

const { subscribe, set, update } = writable<ProjectContext>({
  projectId: null,
  graphId: null,
  outputId: null,
})

export const projectContext = {
  subscribe,
  set,
  update,

  setProject: (projectId: string) => update((ctx) => ({ ...ctx, projectId, graphId: null, outputId: null })),
  setGraph: (graphId: string) => update((ctx) => ({ ...ctx, graphId, outputId: null })),
  setOutput: (outputId: string) => update((ctx) => ({ ...ctx, outputId })),
  clear: () => set({ projectId: null, graphId: null, outputId: null }),
}

/** Active project (derived from asset graph + context). */
export const activeProject = derived([assetGraph, { subscribe }], ([$graph, $ctx]) => {
  if (!$ctx.projectId) return null
  return $graph.projects.find((p) => p.id === $ctx.projectId) ?? null
})

/** Active graph ref. */
export const activeGraph = derived([assetGraph, { subscribe }], ([$graph, $ctx]) => {
  if (!$ctx.projectId || !$ctx.graphId) return null
  const project = $graph.projects.find((p) => p.id === $ctx.projectId)
  return project?.graphs.find((g) => g.id === $ctx.graphId) ?? null
})

/** Active output. */
export const activeOutput = derived([assetGraph, { subscribe }], ([$graph, $ctx]) => {
  if (!$ctx.projectId || !$ctx.outputId) return null
  const project = $graph.projects.find((p) => p.id === $ctx.projectId)
  return project?.outputs.find((o) => o.id === $ctx.outputId) ?? null
})

/** Outputs for the active project. */
export const activeProjectOutputs = derived([assetGraph, { subscribe }], ([$graph, $ctx]) => {
  if (!$ctx.projectId) return []
  const project = $graph.projects.find((p) => p.id === $ctx.projectId)
  return project?.outputs ?? []
})
