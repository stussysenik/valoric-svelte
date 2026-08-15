// Factory — the software-factory resolver.
//
// One seam, many providers. The builder asks for a Generator; this module decides
// which implementation backs it (mock offline by default, Cerebras when a key is
// present and live mode is requested). Adding a target is a decision registered
// here — no caller ever imports a concrete provider, so the swap is invisible.
//
// "Multi-paradigm is just loading of a system prompt for now" — the paradigm is a
// constructor option threaded through to the provider; the factory is where it's
// wired to a concrete generator.

import { CerebrasGenerator, type CerebrasOptions } from './cerebras-generator.js'
import { MockGenerator } from './mock-generator.js'
import type { Generator } from './types.js'

export type ProviderId = 'mock' | 'cerebras'

export interface FactoryOptions {
  /** Which provider backs the seam. Defaults to 'mock' (offline, deterministic). */
  readonly provider?: ProviderId
  /** Threaded to CerebrasGenerator when provider === 'cerebras'. */
  readonly cerebras?: CerebrasOptions
}

/**
 * Resolve a Generator for the given options. Pure and re-entrant — call it per
 * session or per request; implementations are stateless.
 *
 * Resolution order for the default provider:
 *  - explicit `options.provider` wins,
 *  - else 'mock' (offline). Callers opt into live generation explicitly, so a
 *    missing key never silently half-works — it throws at construction instead.
 */
export function createGenerator(options: FactoryOptions = {}): Generator {
  const id = options.provider ?? 'mock'
  switch (id) {
    case 'mock':
      return new MockGenerator()
    case 'cerebras':
      return new CerebrasGenerator(options.cerebras)
  }
}

/**
 * Convenience: a live generator when a key is present, else offline mock. Used by
 * the builder's default path so it works out of the box but flips to live the
 * moment VITE_CEREBRAS_API_KEY is set.
 */
export function createDefaultGenerator(): Generator {
  if (import.meta.env.VITE_CEREBRAS_API_KEY) {
    return new CerebrasGenerator()
  }
  return new MockGenerator()
}
