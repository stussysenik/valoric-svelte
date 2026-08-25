// IR → Graph converter.
// Projects an IR App into a visual node graph (view-model only — see stores/nodes.ts).
//
// Identity stability: a graph node's id is the IR ChildEntry.id that produced it
// ('root' for the screen). Deriving twice from the same IR yields the SAME ids,
// so a positions overlay keyed by id does not churn across structural edits.
// The trade-off flagged in the build-canvas-editor design.

import type { NodeGraph, GraphNode, GraphEdge } from '$stores/nodes.js'
import type { App, NodeKind, ChildEntry } from './ir.js'

/** Map IR node kinds to graph node kinds. */
function irKindToGraph(kind: string): GraphNode['kind'] {
  switch (kind) {
    case 'NScreen':
      return 'screen'
    case 'NStack':
      return 'stack'
    case 'NText':
      return 'text'
    case 'NButton':
      return 'button'
    case 'NInput':
      return 'input'
    case 'NGrid':
      return 'grid'
    case 'NImg':
      return 'image'
    default:
      return 'text'
  }
}

/** Extract a human-readable label from an IR node. */
function irNodeLabel(node: NodeKind): string {
  switch (node.t) {
    case 'NScreen':
      return node.title || 'Screen'
    case 'NText':
      return node.content || 'Text'
    case 'NButton':
      return node.label || 'Button'
    case 'NStack':
      return 'Stack'
    case 'NGrid':
      return 'Grid'
    case 'NInput':
      return node.placeholder || 'Input'
    case 'NImg':
      return node.alt || 'Image'
    default:
      return node.t
  }
}

let edgeIdSeq = 0
function nextEdgeId(): string {
  return `e${++edgeIdSeq}`
}

/** Recursively project an IR node into a graph node with children. */
function buildGraphNode(
  node: NodeKind,
  id: string,
  graph: NodeGraph,
  x: number,
  y: number,
): void {
  const graphNode: GraphNode = {
    id,
    kind: irKindToGraph(node.t),
    x,
    y,
    w: 160,
    h: 80,
    label: irNodeLabel(node),
  }
  graph.nodes[id] = graphNode

  const kids = 'kids' in node ? (node as { kids: ChildEntry[] }).kids : []
  if (Array.isArray(kids) && kids.length > 0) {
    const levelGap = 140
    const nodeGap = 200
    const totalW = kids.length * nodeGap
    const xStart = x - totalW / 2 + nodeGap / 2

    kids.forEach((child, i) => {
      const childX = xStart + i * nodeGap
      const childY = y + levelGap
      buildGraphNode(child.k, child.id, graph, childX, childY)
      const edgeId = nextEdgeId()
      graph.edges[edgeId] = { id: edgeId, from: id, to: child.id }
    })
  }
}

/** Convert an IR App to a visual node graph. */
export function irToGraph(app: App): NodeGraph {
  edgeIdSeq = 0

  const graph: NodeGraph = {
    nodes: {},
    edges: {},
    rootId: 'root',
  }

  if (!app.root) return graph

  buildGraphNode(app.root, 'root', graph, 300, 80)
  return graph
}
