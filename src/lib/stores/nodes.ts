// Node-graph view-model — PURE types + layout only.
//
// This module NO LONGER holds a source-of-truth store. The IR (`document`
// store) is the single source of truth (see define-microkernel law #1); the
// graph view is a projection derived from it via `core/ir-to-graph.ts`.
//
// What survives here:
//   * The view-model shape types (GraphNode / GraphEdge / NodeGraph) — consumed
//     by the converters and their tests.
//   * A pure `autoLayout(graph)` over that shape — positions only, no IR mutation.

export type GraphNodeKind = 'stack' | 'text' | 'button' | 'input' | 'grid' | 'image' | 'screen'

export interface GraphNode {
  id: string
  kind: GraphNodeKind
  x: number
  y: number
  w: number
  h: number
  label: string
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

/**
 * Hierarchical BFS layout: root (screen) at top, children below by level.
 * Pure — returns a new graph with repositioned nodes. Deterministic: the same
 * graph always yields the same positions. Disconnected / unreachable nodes
 * are left untouched.
 */
export function autoLayout(graph: NodeGraph): NodeGraph {
  const nodes: Record<string, GraphNode> = {}
  for (const [id, n] of Object.entries(graph.nodes)) nodes[id] = { ...n }

  const root = Object.values(nodes).find((n) => n.kind === 'screen')
  if (!root) return { ...graph, nodes }

  // BFS over edges from the screen root.
  const levels: Record<string, number> = { [root.id]: 0 }
  const queue: string[] = [root.id]
  while (queue.length > 0) {
    const nid = queue.shift()!
    for (const e of Object.values(graph.edges)) {
      if (e.from === nid && !(e.to in levels)) {
        levels[e.to] = levels[nid]! + 1
        queue.push(e.to)
      }
    }
  }

  const byLevel: Record<number, string[]> = {}
  for (const [nid, level] of Object.entries(levels)) {
    ;(byLevel[level] ??= []).push(nid)
  }

  const levelGap = 140
  const nodeGap = 200
  const startX = 100
  const startY = 80
  for (const [level, ids] of Object.entries(byLevel)) {
    const totalW = ids.length * nodeGap
    const xStart = startX - totalW / 2 + nodeGap / 2
    ids.forEach((nid, i) => {
      const n = nodes[nid]
      if (n) nodes[nid] = { ...n, x: xStart + i * nodeGap, y: startY + Number(level) * levelGap }
    })
  }

  return { ...graph, nodes }
}
