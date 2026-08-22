// Phase 1.2 — meta-component vocabulary is IR-faithful and design-correct.
// Proves every builder composes only existing NodeKind primitives + closed style
// tokens, round-trips through both parser gates, and applies design hierarchy.

import { describe, it, expect } from 'vitest'
import { serializeApp } from '$core/serialize.js'
import { parseApp } from '$core/parse.js'
import type { App, NodeKind } from '$core/ir.js'
import {
  heroSection,
  featureCard,
  featureGrid,
  pricingTier,
  ctaBanner,
  testimonialCard,
  section,
} from './meta-components.js'

// Step scale ranked numerically so "headline bigger than subhead" is comparable.
const STEP_RANK: Record<string, number> = {
  m2: 0,
  m1: 1,
  '0': 2,
  '1': 3,
  '2': 4,
  '3': 5,
  '4': 6,
  '5': 7,
  '6': 8,
  '7': 9,
}

/** Wrap a builder's node in a minimal App and run it through both parser gates. */
function roundTrip(root: NodeKind) {
  const app: App = { v: 1, cells: [], edges: [], root }
  return parseApp(serializeApp(app))
}

type StyleBearer = Extract<NodeKind, { style?: object }>

function stepOf(n: StyleBearer): number {
  return n.style?.step ? STEP_RANK[n.style.step] ?? -1 : -1
}

describe('meta-components round-trip through both parser gates', () => {
  it('heroSection', () => {
    expect(roundTrip(heroSection('Tagline', 'Subhead text', 'Get Started')).ok).toBe(true)
  })

  it('featureCard', () => {
    expect(roundTrip(featureCard('Fast', 'Sub-second edits')).ok).toBe(true)
  })

  it('featureGrid', () => {
    expect(roundTrip(featureGrid([{ title: 'A', desc: 'a' }, { title: 'B', desc: 'b' }])).ok).toBe(true)
  })

  it('pricingTier', () => {
    expect(roundTrip(pricingTier('Pro', '$29', '/mo', ['A', 'B'], 'Start', true)).ok).toBe(true)
  })

  it('ctaBanner', () => {
    expect(roundTrip(ctaBanner('Ready?', 'Sign up')).ok).toBe(true)
  })

  it('testimonialCard', () => {
    expect(roundTrip(testimonialCard('Love it.', '— Jane')).ok).toBe(true)
  })

  it('section', () => {
    expect(roundTrip(section('Features', [featureCard('X', 'x')])).ok).toBe(true)
  })
})

describe('hero hierarchy — headline out-sizes subhead and body', () => {
  it('display headline ranks above the subhead', () => {
    const res = roundTrip(heroSection('Tagline', 'Subhead text', 'Get Started'))
    expect(res.ok).toBe(true)
    if (!res.ok) return

    const root = res.value.root
    expect(root.t).toBe('NStack')
    if (root.t !== 'NStack') return

    const headline = root.kids[0]!.k
    const subhead = root.kids[1]!.k
    expect(headline.t).toBe('NText')
    expect(subhead.t).toBe('NText')
    if (headline.t !== 'NText' || subhead.t !== 'NText') return

    expect(stepOf(headline)).toBeGreaterThan(stepOf(subhead))
  })
})

describe('featureGrid adapts column count', () => {
  it('uses c2 below three features', () => {
    const res = roundTrip(featureGrid([{ title: 'A', desc: 'a' }, { title: 'B', desc: 'b' }]))
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.value.root.t).toBe('NGrid')
    if (res.value.root.t !== 'NGrid') return
    expect(res.value.root.cols).toBe('c2')
  })

  it('uses c3 at three or more features', () => {
    const res = roundTrip(
      featureGrid([
        { title: 'A', desc: 'a' },
        { title: 'B', desc: 'b' },
        { title: 'C', desc: 'c' },
      ]),
    )
    expect(res.ok).toBe(true)
    if (!res.ok) return
    if (res.value.root.t !== 'NGrid') return
    expect(res.value.root.cols).toBe('c3')
  })
})

describe('pricingTier emphasis + hierarchy', () => {
  it('popular tier carries a border emphasis the plain tier lacks', () => {
    const popular = roundTrip(pricingTier('Pro', '$29', '/mo', ['A'], 'Start', true))
    const plain = roundTrip(pricingTier('Pro', '$29', '/mo', ['A'], 'Start', false))
    expect(popular.ok && plain.ok).toBe(true)
    if (!popular.ok || !plain.ok) return
    expect(popular.value.root.t).toBe('NStack')
    expect(plain.value.root.t).toBe('NStack')
    if (popular.value.root.t !== 'NStack' || plain.value.root.t !== 'NStack') return

    expect(popular.value.root.style?.border).toEqual({ w: 'thick' })
    expect(plain.value.root.style?.border).toBeUndefined()
  })

  it('price text step is larger than the tier name step', () => {
    const res = roundTrip(pricingTier('Pro', '$29', '/mo', ['A'], 'Start', true))
    expect(res.ok).toBe(true)
    if (!res.ok) return
    if (res.value.root.t !== 'NStack') return
    const name = res.value.root.kids[0]!.k
    const price = res.value.root.kids[1]!.k
    expect(name.t).toBe('NText')
    expect(price.t).toBe('NText')
    if (name.t !== 'NText' || price.t !== 'NText') return
    expect(stepOf(price)).toBeGreaterThan(stepOf(name))
  })

  it('CTA button is the last child', () => {
    const res = roundTrip(pricingTier('Pro', '$29', '/mo', ['A', 'B'], 'Start', true))
    expect(res.ok).toBe(true)
    if (!res.ok) return
    if (res.value.root.t !== 'NStack') return
    expect(res.value.root.kids.at(-1)!.k.t).toBe('NButton')
  })
})
