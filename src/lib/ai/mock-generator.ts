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
import type { App, NodeKind } from '../core/ir.js'
import { CellId, NodeId } from '../core/ids.js'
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

function textNode(content: string): NodeKind {
  return { t: 'NText', content }
}

function buttonNode(label: string): NodeKind {
  return { t: 'NButton', label, act: { t: 'AIncr', cell: CellId('root') } }
}

function buildDynamicLanding(text: string): App {
  const e = extractEntities(text)

  // Hero section
  const heroKids: NodeKind[] = [
    textNode(e.productName),
    textNode(e.tagline),
  ]
  if (e.hasCta) heroKids.push(buttonNode('Get Started Free'))

  const kids: NodeKind[] = [
    { t: 'NStack', dir: 'dv', gap: 'between', kids: heroKids.map((k, i) => ({ id: NodeId(`hero-${i}`), pos: String.fromCharCode(97 + i), k })) },
  ]

  // Features section
  if (e.features.length > 0) {
    const cols: 'c2' | 'c3' = e.features.length >= 3 ? 'c3' : 'c2'
    const featureKids = e.features.map((f) => ({
      t: 'NStack' as const, dir: 'dv' as const, gap: 'within' as const,
      kids: [
        { id: NodeId('title'), pos: 'a', k: textNode(f) },
        { id: NodeId('desc'), pos: 'b', k: textNode('Built-in, ready to use, easy to customize.') },
      ],
    }))
    kids.push({
      t: 'NGrid', cols, gap: 'between',
      kids: featureKids.map((k, i) => ({ id: NodeId(`feat-${i}`), pos: String.fromCharCode(97 + i), k })),
    })
  }

  // Pricing section (if requested)
  if (e.hasPricing) {
    const priceCols: NodeKind[] = [
      { t: 'NStack', dir: 'dv', gap: 'within', kids: [
        { id: NodeId('title'), pos: 'a', k: textNode('Starter') },
        { id: NodeId('price'), pos: 'b', k: textNode('$0/mo') },
        { id: NodeId('cta'), pos: 'c', k: buttonNode('Start Free') },
      ]},
      { t: 'NStack', dir: 'dv', gap: 'within', kids: [
        { id: NodeId('title'), pos: 'a', k: textNode('Pro') },
        { id: NodeId('price'), pos: 'b', k: textNode('$29/mo') },
        { id: NodeId('cta'), pos: 'c', k: buttonNode('Start Pro') },
      ]},
      { t: 'NStack', dir: 'dv', gap: 'within', kids: [
        { id: NodeId('title'), pos: 'a', k: textNode('Business') },
        { id: NodeId('price'), pos: 'b', k: textNode('$79/mo') },
        { id: NodeId('cta'), pos: 'c', k: buttonNode('Contact Sales') },
      ]},
    ]
    kids.push({
      t: 'NGrid', cols: 'c3', gap: 'between',
      kids: priceCols.map((k, i) => ({ id: NodeId(`price-${i}`), pos: String.fromCharCode(97 + i), k })),
    })
  }

  return {
    v: 1,
    cells: [],
    edges: [],
    root: { t: 'NScreen', title: e.productName, kids: kids.map((k, i) => ({ id: NodeId(`section-${i}`), pos: String.fromCharCode(97 + i), k })) },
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
