// Mock generator — the offline, deterministic provider.
//
// Faithful port of valoric-flutter/lib/src/ai/mock_generator.dart. It never
// touches the network: a keyword scan routes the prompt to one of the template
// App builders, which is then serialized to IR JSON. Building real IR objects
// (never hand-rolled JSON strings) means output always passes Gate 1 — the
// parser accepts exactly what the serializer emits.
//
// v2: Entity extraction makes every generation reflect the user's prompt.
// Product name, features, style, and tagline are pulled from natural language
// and injected into the IR tree. Same offline guarantee, dramatically more
// useful output.
//
// This is the seam default so the builder is fully functional offline; swap in
// CerebrasGenerator for live generation without touching any caller.

import { serializeApp } from '../core/serialize.js'
import type { App, ChildEntry } from '../core/ir.js'
import type { Generated, Generator, Prompt } from './types.js'
import { extractEntities } from './extract.js'
import { counterTemplate } from '../templates/counter.js'
import { todoTemplate } from '../templates/todo.js'

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------

interface Route {
  readonly match: ReadonlyArray<string>
  readonly build: (text: string) => App
}

const ROUTES: readonly Route[] = [
  { match: ['todo', 'task'], build: (_t) => todoTemplate() },
  { match: ['counter', 'count', 'increment'], build: (_t) => counterTemplate() },
  // Everything else becomes a dynamic landing/marketing page.
  { match: ['*'], build: (t) => buildDynamicLanding(t) },
]

function routeFor(text: string): App {
  const hay = text.toLowerCase()
  for (const r of ROUTES) {
    if (r.match.includes('*')) return r.build(text)
    if (r.match.some((m) => hay.includes(m))) return r.build(text)
  }
  return buildDynamicLanding(text)
}

// ---------------------------------------------------------------------------
// Dynamic landing page builder — turns extracted entities into IR.
// ---------------------------------------------------------------------------

function buildDynamicLanding(text: string): App {
  const e = extractEntities(text)
  const kids: ChildEntry[] = []

  // Hero section
  kids.push({
    id: 'hero',
    pos: 'a',
    k: {
      t: 'NStack',
      dir: 'dv',
      gap: 'between',
      kids: [
        { id: 'hero-title', pos: 'a', k: { t: 'NText', content: e.productName } },
        { id: 'hero-tagline', pos: 'b', k: { t: 'NText', content: e.tagline } },
        ...(e.hasCta
          ? [{ id: 'hero-cta', pos: 'c', k: { t: 'NButton', label: 'Get Started Free', act: { t: 'AIncr', cell: 'root' } } }]
          : []),
      ],
    },
  })

  // Features section
  const featureKids: ChildEntry[] = e.features.map((f, i) => ({
    id: `feat-${i}`,
    pos: String.fromCharCode(97 + i),
    k: {
      t: 'NStack',
      dir: 'dv',
      gap: 'within',
      kids: [
        { id: `feat-${i}-title`, pos: 'a', k: { t: 'NText', content: f } },
        { id: `feat-${i}-desc`, pos: 'b', k: { t: 'NText', content: `Built-in, ready to use, easy to customize.` } },
      ],
    },
  }))

  if (featureKids.length > 0) {
    const cols = featureKids.length >= 3 ? 'c3' : featureKids.length >= 2 ? 'c2' : 'c2'
    kids.push({
      id: 'features',
      pos: 'b',
      k: { t: 'NGrid', cols, gap: 'between', kids: featureKids },
    })
  }

  // Pricing section (if requested)
  if (e.hasPricing) {
    kids.push({
      id: 'pricing',
      pos: 'c',
      k: {
        t: 'NGrid',
        cols: 'c3',
        gap: 'between',
        kids: [
          {
            id: 'price-free',
            pos: 'a',
            k: {
              t: 'NStack', dir: 'dv', gap: 'within',
              kids: [
                { id: 'price-free-title', pos: 'a', k: { t: 'NText', content: 'Starter' } },
                { id: 'price-free-amount', pos: 'b', k: { t: 'NText', content: '$0/mo' } },
                { id: 'price-free-cta', pos: 'c', k: { t: 'NButton', label: 'Start Free', act: { t: 'AIncr', cell: 'root' } } },
              ],
            },
          },
          {
            id: 'price-pro',
            pos: 'b',
            k: {
              t: 'NStack', dir: 'dv', gap: 'within',
              kids: [
                { id: 'price-pro-title', pos: 'a', k: { t: 'NText', content: 'Pro' } },
                { id: 'price-pro-amount', pos: 'b', k: { t: 'NText', content: '$29/mo' } },
                { id: 'price-pro-cta', pos: 'c', k: { t: 'NButton', label: 'Start Pro', act: { t: 'AIncr', cell: 'root' } } },
              ],
            },
          },
          {
            id: 'price-biz',
            pos: 'c',
            k: {
              t: 'NStack', dir: 'dv', gap: 'within',
              kids: [
                { id: 'price-biz-title', pos: 'a', k: { t: 'NText', content: 'Business' } },
                { id: 'price-biz-amount', pos: 'b', k: { t: 'NText', content: '$79/mo' } },
                { id: 'price-biz-cta', pos: 'c', k: { t: 'NButton', label: 'Contact Sales', act: { t: 'AIncr', cell: 'root' } } },
              ],
            },
          },
        ],
      },
    })
  }

  return {
    v: 1,
    cells: [],
    edges: [],
    root: { t: 'NScreen', title: e.productName, kids },
  }
}

// ---------------------------------------------------------------------------
// Generator implementation
// ---------------------------------------------------------------------------

export class MockGenerator implements Generator {
  readonly id = 'mock'

  async generate(prompt: Prompt): Promise<Generated> {
    // prompt.prior is ignored offline — every generation is greenfield. Brownfield
    // iteration is a live-provider concern (it can condition on the prior doc).
    const app = routeFor(prompt.text)
    return { json: serializeApp(app), attempts: 1, fromCache: true }
  }
}
