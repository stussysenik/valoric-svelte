import { describe, it, expect } from 'vitest'
import { graphToIr } from '../src/lib/core/graph-to-ir.js'
import type { NodeGraph } from '../src/lib/stores/nodes.js'

describe('graphToIr', () => {
  it('returns null for empty graph', () => {
    const graph: NodeGraph = { nodes: {}, edges: {}, rootId: 'root' }
    expect(graphToIr(graph)).toBeNull()
  })

  it('converts a screen node to IR root', () => {
    const graph: NodeGraph = {
      nodes: {
        n1: { id: 'n1', kind: 'screen', x: 0, y: 0, w: 160, h: 80, label: 'My Page' },
      },
      edges: {},
      rootId: 'n1',
    }
    const ir = graphToIr(graph)
    expect(ir).not.toBeNull()
    expect(ir!.root.t).toBe('NScreen')
    expect((ir!.root as any).title).toBe('My Page')
  })

  it('finds screen node as root automatically', () => {
    const graph: NodeGraph = {
      nodes: {
        n1: { id: 'n1', kind: 'text', x: 0, y: 0, w: 160, h: 80, label: 'Text' },
        n2: { id: 'n2', kind: 'screen', x: 0, y: 100, w: 160, h: 80, label: 'Root' },
      },
      edges: {},
      rootId: 'root',
    }
    const ir = graphToIr(graph)
    expect(ir).not.toBeNull()
    expect(ir!.root.t).toBe('NScreen')
  })

  it('converts children via edges', () => {
    const graph: NodeGraph = {
      nodes: {
        n1: { id: 'n1', kind: 'screen', x: 0, y: 0, w: 160, h: 80, label: 'Page' },
        n2: { id: 'n2', kind: 'text', x: 0, y: 100, w: 160, h: 80, label: 'Hello' },
      },
      edges: {
        e1: { id: 'e1', from: 'n1', to: 'n2' },
      },
      rootId: 'n1',
    }
    const ir = graphToIr(graph)
    expect(ir).not.toBeNull()
    const root = ir!.root as any
    expect(root.kids).toHaveLength(1)
    expect(root.kids[0].k.t).toBe('NText')
    expect(root.kids[0].k.content).toBe('Hello')
  })

  it('generates cells for interactive nodes', () => {
    const graph: NodeGraph = {
      nodes: {
        n1: { id: 'n1', kind: 'screen', x: 0, y: 0, w: 160, h: 80, label: 'Page' },
        n2: { id: 'n2', kind: 'button', x: 0, y: 100, w: 160, h: 80, label: 'Click' },
        n3: { id: 'n3', kind: 'input', x: 0, y: 200, w: 160, h: 80, label: 'Name' },
      },
      edges: {},
      rootId: 'n1',
    }
    const ir = graphToIr(graph)
    expect(ir).not.toBeNull()
    expect(ir!.cells.length).toBeGreaterThanOrEqual(2)
    const cellIds = ir!.cells.map((c) => c.id)
    expect(cellIds).toContain('clicked')
    expect(cellIds).toContain('input-val')
  })

  it('maps all node kinds correctly', () => {
    const kinds = ['stack', 'text', 'button', 'input', 'grid', 'image'] as const
    const expected = ['NStack', 'NText', 'NButton', 'NInput', 'NGrid', 'NImg']

    kinds.forEach((kind, i) => {
      const graph: NodeGraph = {
        nodes: {
          n1: { id: 'n1', kind: 'screen', x: 0, y: 0, w: 160, h: 80, label: 'Page' },
          n2: { id: 'n2', kind, x: 0, y: 100, w: 160, h: 80, label: 'Node' },
        },
        edges: { e1: { id: 'e1', from: 'n1', to: 'n2' } },
        rootId: 'n1',
      }
      const ir = graphToIr(graph)
      expect(ir).not.toBeNull()
      const root = ir!.root as any
      expect(root.kids[0].k.t).toBe(expected[i])
    })
  })
})
