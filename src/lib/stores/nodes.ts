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
  edges: Record<string, GraphEdge>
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
        const edges = { ...g.edges }
        for (const [eid, e] of Object.entries(edges)) {
          if (e.from === id || e.to === id) delete edges[eid]
        }
        return { ...g, nodes, edges }
      }),
    addEdge: (from: string, to: string) =>
      update((g) => {
        const id = `e${from}-${to}`
        const edge: GraphEdge = { id, from, to }
        return { ...g, edges: { ...g.edges, [id]: edge } }
      }),
    removeEdge: (id: string) =>
      update((g) => {
        const edges = { ...g.edges }
        delete edges[id]
        return { ...g, edges }
      }),
    reset: () => set({ nodes: {}, edges: {}, rootId: 'root' }),
    /** Auto-layout: arrange nodes in a hierarchical tree from root. */
    autoLayout: () =>
      update((g) => {
        const nodes = { ...g.nodes }
        const root = Object.values(nodes).find((n) => n.kind === 'screen')
        if (!root) return g
        // Simple BFS layout: root at top, children below
        const levels: Record<string, number> = {}
        const queue: string[] = [root.id]
        levels[root.id] = 0
        while (queue.length > 0) {
          const nid = queue.shift()!
          for (const e of Object.values(g.edges)) {
            if (e.from === nid && !levels[e.to]) {
              levels[e.to] = levels[nid]! + 1
              queue.push(e.to)
            }
          }
        }
        // Group by level
        const byLevel: Record<string, string[]> = {}
        for (const [nid, level] of Object.entries(levels)) {
          byLevel[level] = byLevel[level] || []
          byLevel[level].push(nid)
        }
        // Position nodes
        const levelGap = 140
        const nodeGap = 200
        const startX = 100
        const startY = 80
        for (const [levelStr, ids] of Object.entries(byLevel)) {
          const level = parseInt(levelStr)
          const totalW = ids.length * nodeGap
          const xStart = startX - totalW / 2 + nodeGap / 2
          ids.forEach((nid, i) => {
            if (nodes[nid]) {
              nodes[nid] = {
                ...nodes[nid],
                x: xStart + i * nodeGap,
                y: startY + level * levelGap,
              }
            }
          })
        }
        return { ...g, nodes }
      }),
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
