import { describe, it, expect } from 'vitest'
import { MockGenerator } from '$lib/ai/mock-generator.js'
import { parseApp } from '$core/parse.js'

describe('generate flow (the exact PromptPanel code path)', () => {
  const gen = new MockGenerator()

  async function generate(text: string) {
    const res = await gen.generate({ text, prior: '' })
    return parseApp(res.json)
  }

  it('parses the generated JSON back into a valid App', async () => {
    const result = await generate('A landing page with a hero, features grid, and CTA')
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.value.root.t).toBe('NScreen')
      expect(result.value.root.kids.length).toBeGreaterThan(0)
    }
  })

  it('reflects the prompt product name in the output title', async () => {
    const result = await generate('A marketing landing page for a SaaS product called Nova')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.root.title).toBe('Nova')
  })

  it('handles every recipe prompt without failing', async () => {
    const prompts = [
      'A marketing landing page for a SaaS product called Nova. Hero with headline, subhead, and CTA. Three-column features grid.',
      'A pricing page with three tiers: Starter $0, Pro $29/mo, Business $79/mo.',
      'A feature grid showcasing six product capabilities.',
      'A newsletter signup section with email input and subscribe button.',
      'A testimonial section with three customer quotes.',
    ]
    for (const p of prompts) {
      const r = await generate(p)
      expect(r.ok, `failed for: ${p}`).toBe(true)
    }
  })
})
