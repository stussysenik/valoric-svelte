// Mock generator — the offline, deterministic provider.
//
// Faithful port of valoric-flutter/lib/src/ai/mock_generator.dart. It never
// touches the network: a keyword scan routes the prompt to one of the template
// App builders, which is then serialized to IR JSON. Building real IR objects
// (never hand-rolled JSON strings) means output always passes Gate 1 — the
// parser accepts exactly what the serializer emits.
//
// This is the seam default so the builder is fully functional offline; swap in
// CerebrasGenerator for live generation without touching any caller.

import { serializeApp } from '../core/serialize.js'
import type { App } from '../core/ir.js'
import type { Generated, Generator, Prompt } from './types.js'
import { counterTemplate } from '../templates/counter.js'
import { landingTemplate } from '../templates/landing.js'
import { todoTemplate } from '../templates/todo.js'

interface Route {
  readonly match: ReadonlyArray<string>
  readonly build: () => App
}

// Order matters: first match wins, so more specific phrases precede generic ones.
const ROUTES: readonly Route[] = [
  { match: ['todo', 'task', 'list'], build: todoTemplate },
  { match: ['landing', 'hero', 'marketing', 'homepage'], build: landingTemplate },
  { match: ['counter', 'count', 'increment', 'number'], build: counterTemplate },
]

const FALLBACK: App = landingTemplate()

function routeFor(text: string): App {
  const hay = text.toLowerCase()
  for (const r of ROUTES) {
    if (r.match.some((m) => hay.includes(m))) return r.build()
  }
  return FALLBACK
}

export class MockGenerator implements Generator {
  readonly id = 'mock'

  async generate(prompt: Prompt): Promise<Generated> {
    // prompt.prior is ignored offline — every generation is greenfield. Brownfield
    // iteration is a live-provider concern (it can condition on the prior doc).
    const app = routeFor(prompt.text)
    return { json: serializeApp(app), attempts: 1, fromCache: true }
  }
}
