// Node-graph store — flat id-map of nodes with positions.
// The canvas renders this; the IR is the source of truth for codegen.

import { writable, derived } from 'svelte/store'

export type GraphNodeKind = 'stack' | 'text' | 'button' | 'input' | 'grid' | 'image' | 'screen'

export interface GraphNode {
  id: string
  kind: GraphNodeKind
  x: number
  y: number
  w: number
  h: number
  label: string
  selected?: boolean
}

export interface GraphEdge {
  id: string
  from: string
  to: string
}

export interface NodeGraph {
  nodes: Record<string, GraphNode>
  edges: Record<string, GraphNode>
  rootId: string
}

let seq = 0
function nextId(): string {
  return `n${++seq}`
}

function createNodeGraph() {
  const { subscribe, set, update } = writable<NodeGraph>({
    nodes: {},
    edges: {},
    rootId: 'root',
  })

  return {
    subscribe,
    addNode: (kind: GraphNodeKind, x: number, y: number, label?: string) =>
      update((g) => {
        const id = nextId()
        const node: GraphNode = {
          id,
          kind,
          x,
          y,
          w: 160,
          h: 80,
          label: label ?? kind,
        }
        return { ...g, nodes: { ...g.nodes, [id]: node } }
      }),
    moveNode: (id: string, x: number, y: number) =>
      update((g) => {
        const node = g.nodes[id]
        if (!node) return g
        return { ...g, nodes: { ...g.nodes, [id]: { ...node, x, y } } }
      }),
    selectNode: (id: string | null) =>
      update((g) => {
        const nodes: Record<string, GraphNode> = {}
        for (const [nid, n] of Object.entries(g.nodes)) {
          nodes[nid] = { ...n, selected: nid === id }
        }
        return { ...g, nodes }
      }),
    removeNode: (id: string) =>
      update((g) => {
        const nodes = { ...g.nodes }
        delete nodes[id]
        return { ...g, nodes }
      }),
    reset: () => set({ nodes: {}, edges: {}, rootId: 'root' }),
  }
}

export const nodeGraph = createNodeGraph()

/** Selected node id (derived). */
export const selectedNodeId = derived([nodeGraph], ([$g]) => {
  for (const [id, n] of Object.entries($g.nodes)) {
    if (n.selected) return id
  }
  return null
})
