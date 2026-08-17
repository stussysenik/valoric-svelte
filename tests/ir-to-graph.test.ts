import { describe, it, expect } from 'vitest'
import { irToGraph } from '../src/lib/core/ir-to-graph.js'
import type { App, NodeKind } from '../src/lib/core/ir.ts'

describe('irToGraph', () => {
  it('returns empty graph for empty IR', () => {
    const app: App = { v: 1, cells: [], edges: [], root: { t: 'NText', content: '' } }
    const graph = irToGraph(app)
    expect(Object.keys(graph.nodes).length).toBe(1) // still creates a node for root
  })

  it('converts a screen node to graph', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: { t: 'NScreen', title: 'My Page', kids: [] },
    }
    const graph = irToGraph(app)
    const nodes = Object.values(graph.nodes)
    expect(nodes.length).toBe(1)
    expect(nodes[0].kind).toBe('screen')
    expect(nodes[0].label).toBe('My Page')
  })

  it('converts children recursively', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NScreen',
        title: 'Page',
        kids: [
          { id: 'c1', pos: '0', k: { t: 'NText', content: 'Hello' } },
          { id: 'c2', pos: '0', k: { t: 'NButton', label: 'Click', act: { t: 'ASet', cell: 'x', to: { t: 'VBool', b: true } } } },
        ],
      },
    }
    const graph = irToGraph(app)
    const nodes = Object.values(graph.nodes)
    expect(nodes.length).toBe(3) // screen + text + button
    const kinds = nodes.map((n) => n.kind).sort()
    expect(kinds).toContain('screen')
    expect(kinds).toContain('text')
    expect(kinds).toContain('button')
  })

  it('creates edges between parent and children', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NScreen',
        title: 'Page',
        kids: [
          { id: 'c1', pos: '0', k: { t: 'NText', content: 'Hello' } },
        ],
      },
    }
    const graph = irToGraph(app)
    const edges = Object.values(graph.edges)
    expect(edges.length).toBe(1)
    expect(edges[0].from).toBeDefined()
    expect(edges[0].to).toBeDefined()
  })

  it('positions children below parent', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NScreen',
        title: 'Page',
        kids: [
          { id: 'c1', pos: '0', k: { t: 'NText', content: 'Hello' } },
        ],
      },
    }
    const graph = irToGraph(app)
    const nodes = Object.values(graph.nodes)
    const screen = nodes.find((n) => n.kind === 'screen')
    const text = nodes.find((n) => n.kind === 'text')
    expect(screen).toBeDefined()
    expect(text).toBeDefined()
    expect(text!.y).toBeGreaterThan(screen!.y)
  })

  it('maps all IR kinds to graph kinds', () => {
    const kinds: [string, string][] = [
      ['NStack', 'stack'],
      ['NText', 'text'],
      ['NButton', 'button'],
      ['NInput', 'input'],
      ['NGrid', 'grid'],
      ['NImg', 'image'],
    ]

    kinds.forEach(([irKind, graphKind]) => {
      const app: App = {
        v: 1,
        cells: [],
        edges: [],
        root: { t: irKind as any, kids: [] },
      }
      const graph = irToGraph(app)
      const nodes = Object.values(graph.nodes)
      expect(nodes[0].kind).toBe(graphKind)
    })
  })
})
