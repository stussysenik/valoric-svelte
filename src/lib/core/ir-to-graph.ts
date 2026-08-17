// IR → Graph converter.
// The reverse of graph-to-ir: take an IR App and produce a visual node graph.
// This lets AI-generated IR (from prompts) be visualized and edited in the graph.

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

let nodeIdSeq = 0
let edgeIdSeq = 0

function nextNodeId(): string {
  return `n${++nodeIdSeq}`
}

function nextEdgeId(): string {
  return `e${++edgeIdSeq}`
}

/** Recursively convert IR node to graph node with children. */
function buildGraphNode(
  node: NodeKind,
  graph: NodeGraph,
  x: number,
  y: number,
): { id: string; x: number; y: number } {
  const id = nextNodeId()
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

  // Process children
  const kids = 'kids' in node ? (node as any).kids : []
  if (Array.isArray(kids)) {
    const levelGap = 140
    const nodeGap = 200
    const totalW = kids.length * nodeGap
    const xStart = x - totalW / 2 + nodeGap / 2

    kids.forEach((child: ChildEntry, i: number) => {
      const childX = xStart + i * nodeGap
      const childY = y + levelGap
      const result = buildGraphNode(child.k, graph, childX, childY)
      const edge: GraphEdge = { id: nextEdgeId(), from: id, to: result.id }
      graph.edges[edge.id] = edge
    })
  }

  return { id, x, y }
}

/** Convert an IR App to a visual node graph. */
export function irToGraph(app: App): NodeGraph {
  nodeIdSeq = 0
  edgeIdSeq = 0

  const graph: NodeGraph = {
    nodes: {},
    edges: {},
    rootId: 'root',
  }

  if (!app.root) return graph

  buildGraphNode(app.root, graph, 300, 80)
  return graph
}
