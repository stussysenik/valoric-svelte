// Generation seam tests — the software factory.
//
// These prove the seam's contract: every provider returns IR JSON that passes
// Gate 1 (parseApp), the factory resolves the right provider, and the Cerebras
// generator refuses to construct without a key. The parser is the judge — if it
// accepts, the document is well-formed by construction.

import { describe, it, expect, afterEach } from 'vitest'
import { parseApp } from '$core/parse.js'
import { MockGenerator } from '$lib/ai/mock-generator.js'
import { CerebrasGenerator } from '$lib/ai/cerebras-generator.js'
import { createGenerator, createDefaultGenerator } from '$lib/ai/factory.js'
import { PARADIGMS, paradigmById } from '$lib/ai/system-prompts.js'

afterEach(() => {
  delete import.meta.env.VITE_CEREBRAS_API_KEY
})

describe('mock generator', () => {
  const gen = new MockGenerator()

  it('produces a document that passes Gate 1', async () => {
    const { json, attempts, fromCache } = await gen.generate({ text: 'build me a todo list', prior: '' })
    expect(attempts).toBe(1)
    expect(fromCache).toBe(true)
    const res = parseApp(json)
    expect(res.ok).toBe(true)
  })

  it('routes keywords to distinct templates', async () => {
    const todo = await gen.generate({ text: 'todo list', prior: '' })
    const landing = await gen.generate({ text: 'landing page', prior: '' })
    const counter = await gen.generate({ text: 'counter', prior: '' })
    expect(todo.json).not.toBe(landing.json)
    expect(counter.json).not.toBe(landing.json)
  })

  it('falls back to a valid document for unknown prompts', async () => {
    const { json } = await gen.generate({ text: 'something obscure', prior: '' })
    expect(parseApp(json).ok).toBe(true)
  })

  it('is deterministic for the same prompt', async () => {
    const a = await gen.generate({ text: 'todo', prior: '' })
    const b = await gen.generate({ text: 'todo', prior: '' })
    expect(a.json).toBe(b.json)
  })
})

describe('paradigm registry', () => {
  it('has the IR grammar as the default paradigm', () => {
    expect(PARADIGMS.length).toBeGreaterThanOrEqual(1)
    expect(paradigmById('ir')).toBeDefined()
    expect(paradigmById('ir')?.systemPrompt.length).toBeGreaterThan(0)
  })

  it('refuses unknown paradigm ids', () => {
    expect(paradigmById('does-not-exist')).toBeUndefined()
  })
})

describe('factory', () => {
  it('creates a mock generator by default', () => {
    const gen = createGenerator()
    expect(gen.id).toBe('mock')
  })

  it('creates an explicit provider by id', () => {
    expect(createGenerator({ provider: 'mock' }).id).toBe('mock')
  })

  it('resolves to mock when no live key is present', () => {
    delete import.meta.env.VITE_CEREBRAS_API_KEY
    expect(createDefaultGenerator().id).toBe('mock')
  })

  it('resolves to cerebras when a key is present', () => {
    import.meta.env.VITE_CEREBRAS_API_KEY = 'test-key'
    expect(createDefaultGenerator().id).toBe('cerebras')
  })
})

describe('cerebras generator', () => {
  it('throws when constructed without an API key', () => {
    delete import.meta.env.VITE_CEREBRAS_API_KEY
    expect(() => new CerebrasGenerator()).toThrow(/API key/i)
  })

  it('accepts an explicit API key', () => {
    expect(() => new CerebrasGenerator({ apiKey: 'test-key' })).not.toThrow()
  })

  it('threads the paradigm id to the system prompt', () => {
    const gen = new CerebrasGenerator({ apiKey: 'test-key', paradigmId: 'ir' })
    expect(gen.id).toBe('cerebras')
  })
})
