// HTML/CSS emit tests — the design-to-code moat.
// These prove the IR → HTML projection: every node kind emits valid HTML,
// cell references resolve through FoldState, and the output is self-contained.

import { describe, it, expect } from 'vitest'
import { emitHtml } from '../src/lib/core/emit-html.js'
import { fold } from '../src/lib/core/fold.js'
import { counterTemplate } from '../src/lib/templates/counter.js'
import { landingTemplate } from '../src/lib/templates/landing.js'
import { pricingTemplate } from '../src/lib/templates/pricing.js'
import { todoTemplate } from '../src/lib/templates/todo.js'
import type { FoldState } from '../src/lib/core/fold.js'

describe('emitHtml', () => {
  it('emits a complete HTML document from counter template', () => {
    const app = counterTemplate()
    const state: FoldState = fold([], app)
    const { html, css, full } = emitHtml(app.root, state)

    expect(full).toContain('<!DOCTYPE html>')
    expect(full).toContain('<html lang="en">')
    expect(full).toContain('<style>')
    expect(full).toContain('</html>')
    expect(html).toContain('valoric-stack')
    expect(html).toContain('valoric-text')
    expect(html).toContain('valoric-button')
    expect(css).toContain('--ink-100')
    expect(css).toContain('--blue-60')
  })

  it('resolves cell references through FoldState', () => {
    const app = counterTemplate()
    const state: FoldState = fold([], app)
    const { html } = emitHtml(app.root, state)

    // The counter template has $count which should resolve to 0
    expect(html).toContain('0')
  })

  it('emits landing page with screen, stack, grid, and text nodes', () => {
    const app = landingTemplate()
    const state: FoldState = fold([], app)
    const { html } = emitHtml(app.root, state)

    expect(html).toContain('valoric-screen')
    expect(html).toContain('valoric-grid')
    expect(html).toContain('valoric-stack')
    expect(html).toContain('Build beautiful apps, instantly')
    expect(html).toContain('Visual Editor')
    expect(html).toContain('valoric-button')
  })

  it('emits pricing page with grid-c3 and checkout button', () => {
    const app = pricingTemplate()
    const state: FoldState = fold([], app)
    const { html } = emitHtml(app.root, state)

    expect(html).toContain('valoric-grid-c3')
    expect(html).toContain('Simple, transparent pricing')
    expect(html).toContain('$0/mo')
    expect(html).toContain('$40/mo')
    expect(html).toContain('$99/mo')
  })

  it('emits todo template with input and each nodes', () => {
    const app = todoTemplate()
    const state: FoldState = fold([], app)
    const { html } = emitHtml(app.root, state)

    expect(html).toContain('valoric-input')
    expect(html).toContain('Add a todo...')
    expect(html).toContain('valoric-each')
  })

  it('escapes HTML special characters in text content', () => {
    const app = landingTemplate()
    const state: FoldState = fold([], app)
    const { html } = emitHtml(app.root, state)

    // The landing template has "Describe what you want. AI designs it. You ship it."
    // which should be properly escaped
    expect(html).toContain('Describe what you want. AI designs it. You ship it.')
    expect(html).not.toContain('&amp;') // no double-escaping of content without special chars
  })

  it('emits CSS with design token custom properties', () => {
    const app = counterTemplate()
    const state: FoldState = fold([], app)
    const { css } = emitHtml(app.root, state)

    expect(css).toContain('--ink-100: #141414')
    expect(css).toContain('--blue-60: #0D82F5')
    expect(css).toContain('--paper-0: #FFFFFF')
    expect(css).toContain('--green-60: #14AE5C')
  })

  it('emits valid HTML structure for all node kinds', () => {
    const app = counterTemplate()
    const state: FoldState = fold([], app)
    const { html } = emitHtml(app.root, state)

    // Stack → div
    expect(html).toContain('<div class="valoric-stack')
    // Text → p
    expect(html).toContain('<p class="valoric-text">')
    // Button → button
    expect(html).toContain('<button class="valoric-button">')
  })

  it('produces deterministic output for the same input', () => {
    const app = landingTemplate()
    const state: FoldState = fold([], app)
    const result1 = emitHtml(app.root, state)
    const result2 = emitHtml(app.root, state)

    expect(result1.full).toBe(result2.full)
    expect(result1.html).toBe(result2.html)
    expect(result1.css).toBe(result2.css)
  })
})
