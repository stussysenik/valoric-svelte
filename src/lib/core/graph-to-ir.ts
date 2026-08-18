// Graph → IR converter.
// The node graph is a visual editor; the IR is the source of truth for codegen.
// This module bridges the two: graph positions are visual only, structure is semantic.

import type { NodeGraph } from '$stores/nodes.js'
import type {
  App,
  NodeKind,
  ChildEntry,
  Cell,
  EdgeData,
  SpaceRank,
  Dir,
} from './ir.js'
import { NodeId as NodeIdCtor, CellId as CellIdCtor } from './ids.js'

/** Map graph node kinds to IR node kind constructors. */
function nodeKindToIr(kind: string, label: string): NodeKind {
  switch (kind) {
    case 'screen':
      return { t: 'NScreen', title: label, kids: [] }
    case 'stack':
      return { t: 'NStack', dir: 'dv', gap: 'groupPad', kids: [] }
    case 'text':
      return { t: 'NText', content: label }
    case 'button':
      return { t: 'NButton', label, act: { t: 'ASet', cell: CellIdCtor('clicked'), to: { t: 'VBool', b: true } } }
    case 'input':
      return { t: 'NInput', cell: CellIdCtor('input-val'), placeholder: label }
    case 'grid':
      return { t: 'NGrid', cols: 'c3', gap: 'groupPad', kids: [] }
    case 'image':
      return { t: 'NImg', src: '', alt: label }
    default:
      return { t: 'NText', content: label }
  }
}

/** Build child entries from edges, preserving order. */
function buildChildren(nodeId: string, graph: NodeGraph): ChildEntry[] {
  const childIds = Object.values(graph.edges)
    .filter((e) => e.from === nodeId)
    .map((e) => e.to)

  return childIds
    .filter((id) => graph.nodes[id])
    .map((id) => {
      const child = graph.nodes[id]
      return {
        id: NodeIdCtor(id),
        pos: '0',
        k: buildIrNode(id, graph),
      }
    })
}

/** Recursively build IR node from graph node. */
function buildIrNode(nodeId: string, graph: NodeGraph): NodeKind {
  const node = graph.nodes[nodeId]
  if (!node) return { t: 'NText', content: '' }

  const ir = nodeKindToIr(node.kind, node.label)
  // Set children for container types
  if ('kids' in ir && Array.isArray(ir.kids)) {
    ir.kids = buildChildren(nodeId, graph)
  }
  return ir
}

/** Find the root node (screen kind, or first node if no screen). */
function findRoot(graph: NodeGraph): string | null {
  const screen = Object.values(graph.nodes).find((n) => n.kind === 'screen')
  if (screen) return screen.id
  const ids = Object.keys(graph.nodes)
  return ids.length > 0 ? ids[0]! : null
}

/** Convert a node graph to a valid IR App. */
export function graphToIr(graph: NodeGraph): App | null {
  const rootId = findRoot(graph)
  if (!rootId) return null

  const root = buildIrNode(rootId, graph)
  const cells: Cell[] = []
  const edges: EdgeData[] = []

  // Collect cells and edges from the graph
  for (const edge of Object.values(graph.edges)) {
    edges.push({ src: { t: 'SCell' as const, id: CellIdCtor(edge.from) }, dst: edge.to })
  }

  // Generate cells for interactive nodes
  for (const node of Object.values(graph.nodes)) {
    if (node.kind === 'button') {
      cells.push({ id: CellIdCtor('clicked'), ty: { t: 'TBool' }, init: { t: 'VBool', b: false } })
    }
    if (node.kind === 'input') {
      cells.push({ id: CellIdCtor('input-val'), ty: { t: 'TStr' }, init: { t: 'VStr', s: '' } })
    }
  }

  return {
    v: 1,
    cells,
    edges,
    root,
  }
}
