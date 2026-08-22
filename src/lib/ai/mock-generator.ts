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
import { NodeId } from '../core/ids.js'
import type { Generated, Generator, Prompt } from './types.js'
import { extractEntities } from './extract.js'
import { counterTemplate } from '../templates/counter.js'
import { todoTemplate } from '../templates/todo.js'
import {
  heroSection,
  featureGrid,
  pricingTier,
  ctaBanner,
  testimonialCard,
  section,
} from './meta-components.js'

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

/** A one-line body for a feature card, derived from its title — never the old static boilerplate. */
function featureBody(title: string): string {
  return `Everything you need to ${title.toLowerCase()}, without the complexity.`
}

function buildDynamicLanding(text: string): App {
  const e = extractEntities(text)

  // The meta-component builders own design (step, weight, color, radius, border);
  // this function owns composition — choosing which sections appear and feeding
  // extracted entities into them. No raw textNode/buttonNode, no boilerplate body.
  const kids: NodeKind[] = [
    heroSection(e.productName, e.tagline, e.hasCta ? 'Get Started Free' : undefined),
  ]

  if (e.features.length > 0) {
    kids.push(
      featureGrid(e.features.map((f) => ({ title: f, desc: featureBody(f) }))),
    )
  }

  if (e.hasPricing) {
    kids.push(
      section('Pricing', [
        pricingTier('Starter', '$0', '/mo', ['Single player', 'Community support'], 'Start Free'),
        pricingTier('Pro', '$29', '/mo', ['Team seats', 'Priority support', 'Integrations'], 'Start Pro', true),
        pricingTier('Business', '$79', '/mo', ['SSO', 'SLA', 'Dedicated CSM'], 'Contact Sales'),
      ]),
    )
  }

  if (e.hasTestimonials) {
    kids.push(
      section('Loved by teams', [
        testimonialCard('Shipped in days, not quarters.', '— a founding engineer'),
        testimonialCard('Finally a tool our whole team agrees on.', '— a product lead'),
        testimonialCard('The offline-first promise actually holds.', '— an engineering manager'),
      ]),
    )
  }

  if (e.hasCta) {
    kids.push(ctaBanner('Ready to build?', 'Start Free'))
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
