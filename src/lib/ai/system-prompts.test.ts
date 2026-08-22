// Phase 3 — the Component vocabulary shapes the prompt teaches are real IR:
// each example JSON passes both parser gates, and matches what the builders emit.
import { describe, it, expect } from 'vitest'
import { parseApp } from '$core/parse.js'
import type { App, NodeKind } from '$core/ir.js'
import { CellId, NodeId } from '$core/ids.js'
import {
  heroSection,
  featureGrid,
  pricingTier,
} from './meta-components.js'

/** Wrap a node (the example shape) in a minimal App and run both parser gates. */
function parseRoot(root: NodeKind) {
  const app: App = { v: 1, cells: [], edges: [], root }
  return parseApp(JSON.stringify(app))
}

describe('prompt example shapes pass both parser gates', () => {
  it('hero shape', () => {
    const res = parseRoot({
      t: 'NStack',
      dir: 'dv',
      gap: 'between',
      style: { align: 'center', pad: 'wide', radius: 'm' },
      kids: [
        { id: NodeId('hero-1'), pos: 'a', k: { t: 'NText', content: 'Headline', style: { step: '6', weight: 'bold' } } },
        { id: NodeId('hero-2'), pos: 'b', k: { t: 'NText', content: 'Subhead', style: { step: '3', fg: 'ink-mid' } } },
        { id: NodeId('hero-3'), pos: 'c', k: { t: 'NButton', label: 'Start', act: { t: 'AIncr', cell: CellId('cta') }, style: { bg: 'blue-deep' } } },
      ],
    })
    expect(res.ok).toBe(true)
  })

  it('feature grid shape', () => {
    const res = parseRoot({
      t: 'NGrid',
      cols: 'c3',
      gap: 'between',
      kids: [
        {
          id: NodeId('feat-1'),
          pos: 'a',
          k: {
            t: 'NStack',
            dir: 'dv',
            gap: 'within',
            style: { pad: 'comfy', bg: 'paper-soft', radius: 'm', border: { w: 'thin' } },
            kids: [
              { id: NodeId('fc-1'), pos: 'a', k: { t: 'NText', content: 'Title', style: { step: '3', weight: 'medium' } } },
              { id: NodeId('fc-2'), pos: 'b', k: { t: 'NText', content: 'Body', style: { step: '1', fg: 'ink-mid' } } },
            ],
          },
        },
      ],
    })
    expect(res.ok).toBe(true)
  })

  it('pricing tier shape (popular)', () => {
    const res = parseRoot({
      t: 'NStack',
      dir: 'dv',
      gap: 'within',
      style: { pad: 'comfy', bg: 'paper-soft', border: { w: 'thick' }, radius: 'm' },
      kids: [
        { id: NodeId('tier-1'), pos: 'a', k: { t: 'NText', content: 'Pro', style: { step: '1', weight: 'medium', fg: 'ink-mid' } } },
        { id: NodeId('tier-2'), pos: 'b', k: { t: 'NText', content: '$29', style: { step: '5', weight: 'bold' } } },
        { id: NodeId('tier-3'), pos: 'c', k: { t: 'NText', content: 'A feature', style: { step: '1', fg: 'ink-mid' } } },
        { id: NodeId('tier-4'), pos: 'd', k: { t: 'NButton', label: 'Start', act: { t: 'AIncr', cell: CellId('cta') }, style: { bg: 'blue-deep' } } },
      ],
    })
    expect(res.ok).toBe(true)
  })
})

describe('prompt shapes are structurally consistent with builder output', () => {
  it('hero builder emits the same node kinds + token roles as the prompt hero', () => {
    const res = parseRoot(heroSection('Headline', 'Subhead', 'Start'))
    expect(res.ok).toBe(true)
    if (!res.ok) return
    const root = res.value.root
    expect(root.t).toBe('NStack')
    if (root.t !== 'NStack') return
    const headline = root.kids[0]!.k
    const cta = root.kids[2]!.k
    expect(headline.t).toBe('NText')
    expect(cta.t).toBe('NButton')
    if (headline.t === 'NText' && cta.t === 'NButton') {
      expect(headline.style?.step).toBe('6')
      expect(headline.style?.weight).toBe('bold')
      expect(cta.style?.bg).toBe('blue-deep')
    }
  })

  it('pricing builder emits the popular border emphasis the prompt tier teaches', () => {
    const res = parseRoot(pricingTier('Pro', '$29', '/mo', ['A feature'], 'Start', true))
    expect(res.ok).toBe(true)
    if (!res.ok) return
    if (res.value.root.t !== 'NStack') return
    expect(res.value.root.style?.border).toEqual({ w: 'thick' })
  })

  it('featureGrid matches the prompt grid cols rule (c2 below 3, c3 at 3+)', () => {
    const two = parseRoot(featureGrid([{ title: 'A', desc: 'a' }, { title: 'B', desc: 'b' }]))
    const three = parseRoot(featureGrid([{ title: 'A', desc: 'a' }, { title: 'B', desc: 'b' }, { title: 'C', desc: 'c' }]))
    expect(two.ok && three.ok).toBe(true)
    if (!two.ok || !three.ok) return
    if (two.value.root.t !== 'NGrid' || three.value.root.t !== 'NGrid') return
    expect(two.value.root.cols).toBe('c2')
    expect(three.value.root.cols).toBe('c3')
  })
})
