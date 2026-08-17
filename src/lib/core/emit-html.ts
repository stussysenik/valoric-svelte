// Emit HTML — walks the IR tree into production-ready HTML + CSS.
// The IR is the source of truth; the HTML is a projection.
// Exhaustive switch over NodeKind — adding a kind breaks this file at compile time.
//
// This is the design-to-code moat: the IR's emit target is product code,
// not just a picture. The output is a self-contained HTML document that
// uses CSS custom properties derived from the design tokens.
//
// v2: Enhanced typography, spacing, and visual hierarchy. Generated pages
// now look production-quality — proper hero sizing, card styles, and
// responsive layout.

import type { NodeKind, ChildEntry, Val } from './ir.js'
import type { FoldState } from './fold.js'
import { TOKENS, spaceToGap } from './style.js'

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface HtmlEmitResult {
  readonly html: string
  readonly css: string
  readonly full: string
}

/**
 * Emit the IR tree as a complete, self-contained HTML document.
 * Includes a <style> block with the design token variables and layout rules.
 */
export function emitHtml(root: NodeKind, state: FoldState | null): HtmlEmitResult {
  const body = emitNode(root, state)
  const css = generateCss()
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Generated with Valoric</title>
  <style>
${css}
  </style>
</head>
<body>
${body}
</body>
</html>`

  return { html: body, css, full: html }
}

// ---------------------------------------------------------------------------
// CSS generation — design tokens as custom properties + layout utilities
// ---------------------------------------------------------------------------

function generateCss(): string {
  const t = TOKENS
  return `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif; font-size: 16px; color: ${t.ink[100]}; background: ${t.paper[0]}; line-height: 1.6; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
:root {
  --ink-100: ${t.ink[100]};
  --ink-70: ${t.ink[70]};
  --ink-50: ${t.ink[50]};
  --paper-0: ${t.paper[0]};
  --paper-20: ${t.paper[20]};
  --paper-40: ${t.paper[40]};
  --blue-60: ${t.blue[60]};
  --blue-40: ${t.blue[40]};
  --blue-10: ${t.blue[10]};
  --green-60: ${t.green[60]};
  --amber-60: ${t.amber[60]};
  --red-60: ${t.red[60]};
}
.valoric-screen { display: flex; flex-direction: column; min-height: 100vh; width: 100%; }
.valoric-stack { display: flex; }
.valoric-stack-row { flex-direction: row; }
.valoric-stack-col { flex-direction: column; }
.valoric-grid { display: grid; }
.valoric-text { font-size: 1rem; font-weight: 400; color: var(--ink-100); line-height: 1.6; }
.valoric-text-hero { font-size: 3.5rem; font-weight: 800; color: var(--ink-100); line-height: 1.1; letter-spacing: -0.02em; }
.valoric-text-tagline { font-size: 1.25rem; font-weight: 400; color: var(--ink-70); line-height: 1.5; }
.valoric-text-card-title { font-size: 1.125rem; font-weight: 600; color: var(--ink-100); }
.valoric-text-card-desc { font-size: 0.9375rem; font-weight: 400; color: var(--ink-70); line-height: 1.5; }
.valoric-text-price { font-size: 2rem; font-weight: 700; color: var(--ink-100); }
.valoric-text-price-label { font-size: 1rem; font-weight: 600; color: var(--ink-70); text-transform: uppercase; letter-spacing: 0.05em; }
.valoric-button { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 1.5rem; font-size: 1rem; font-weight: 600; color: #FFFFFF; background: var(--blue-60); border: none; border-radius: 8px; cursor: pointer; transition: all 200ms ease; text-decoration: none; }
.valoric-button:hover { background: var(--blue-40); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(92, 124, 255, 0.3); }
.valoric-button-lg { padding: 1rem 2rem; font-size: 1.125rem; }
.valoric-input { padding: 0.75rem 1rem; font-size: 1rem; color: var(--ink-100); background: #FFFFFF; border: 1px solid var(--paper-40); border-radius: 8px; outline: none; width: 100%; transition: border-color 150ms ease; }
.valoric-input:focus { border-color: var(--blue-60); box-shadow: 0 0 0 3px var(--blue-10); }
.valoric-img { max-width: 100%; height: auto; border-radius: 8px; }
.valoric-checkout { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 2rem; font-size: 1.125rem; font-weight: 600; color: #FFFFFF; background: var(--green-60); border: none; border-radius: 8px; cursor: pointer; transition: all 200ms ease; }
.valoric-checkout:hover { opacity: 0.9; transform: translateY(-1px); }
.valoric-card { background: #FFFFFF; border: 1px solid var(--paper-40); border-radius: 12px; padding: 2rem; transition: all 200ms ease; }
.valoric-card:hover { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06); transform: translateY(-2px); }
.valoric-each-item { width: 100%; }
.valoric-section { width: 100%; max-width: 1200px; margin: 0 auto; padding: 4rem 2rem; }
.valoric-section-hero { text-align: center; padding: 6rem 2rem; }
.valoric-hero-content { max-width: 700px; margin: 0 auto; display: flex; flex-direction: column; align-items: center; gap: 1.5rem; }
.valoric-features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; max-width: 1200px; margin: 0 auto; padding: 4rem 2rem; }
.valoric-pricing-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; max-width: 1000px; margin: 0 auto; padding: 4rem 2rem; }
.valoric-price-card { background: #FFFFFF; border: 1px solid var(--paper-40); border-radius: 16px; padding: 2.5rem 2rem; text-align: center; display: flex; flex-direction: column; gap: 1rem; transition: all 200ms ease; }
.valoric-price-card:hover { border-color: var(--blue-60); box-shadow: 0 12px 32px rgba(92, 124, 255, 0.1); }
.valoric-footer { text-align: center; padding: 3rem 2rem; color: var(--ink-50); font-size: 0.875rem; border-top: 1px solid var(--paper-40); margin-top: auto; }
@media (max-width: 768px) {
  .valoric-text-hero { font-size: 2.5rem; }
  .valoric-features-grid { grid-template-columns: 1fr; padding: 3rem 1.5rem; }
  .valoric-pricing-grid { grid-template-columns: 1fr; padding: 3rem 1.5rem; }
  .valoric-section-hero { padding: 4rem 1.5rem; }
}`
}

// ---------------------------------------------------------------------------
// Node emission — exhaustive over NodeKind
// ---------------------------------------------------------------------------

function emitNode(node: NodeKind, state: FoldState | null): string {
  switch (node.t) {
    case 'NStack':
      return emitStack(node, state)
    case 'NText':
      return emitText(node, state)
    case 'NButton':
      return emitButton(node)
    case 'NInput':
      return emitInput(node, state)
    case 'NEach':
      return emitEach(node, state)
    case 'NImg':
      return emitImg(node)
    case 'NScreen':
      return emitScreen(node, state)
    case 'NGrid':
      return emitGrid(node, state)
    case 'NCheckout':
      return emitCheckout(node)
    case 'NPath':
      return emitPath(node)
    case 'NSurface':
      return emitSurface(node)
  }
}

function emitStack(node: Extract<NodeKind, { t: 'NStack' }>, state: FoldState | null): string {
  const dir = node.dir === 'dh' ? 'row' : 'col'
  const gap = spaceToGap(node.gap)
  const isHero = node.gap === 'between' && dir === 'col'
  const style = `display: flex; flex-direction: ${dir === 'row' ? 'row' : 'column'}; gap: ${gap}; align-items: center; justify-content: center; ${isHero ? 'text-align: center;' : ''}`
  const kids = node.kids.map((kid) => emitChild(kid, state)).join('\n')
  return `  <div class="valoric-stack valoric-stack-${dir}" style="${style}">\n${kids}\n  </div>`
}

function emitText(node: Extract<NodeKind, { t: 'NText' }>, state: FoldState | null): string {
  let content = node.content
  if (content.startsWith('$') && state) {
    const cellId = content.slice(1)
    if (state.cells[cellId] !== undefined) {
      content = valToString(state.cells[cellId])
    }
  }

  // Heuristic: if the text looks like a product name (short, capitalized, no period), make it a hero title
  const isHeroTitle = content.length < 40 && /^[A-Z]/.test(content) && !content.includes('.') && !content.includes(',')
  const isTagline = content.length > 30 && content.length < 120 && !content.includes('.') && /^[A-Z]/.test(content)
  const isPrice = /^\$/.test(content)
  const isPriceLabel = /^(Starter|Pro|Business|Enterprise|Free)/i.test(content)

  let cls = 'valoric-text'
  if (isHeroTitle) cls = 'valoric-text-hero'
  else if (isTagline) cls = 'valoric-text-tagline'
  else if (isPrice) cls = 'valoric-text-price'
  else if (isPriceLabel) cls = 'valoric-text-price-label'

  return `    <p class="${cls}">${escapeHtml(content)}</p>`
}

function emitButton(node: Extract<NodeKind, { t: 'NButton' }>): string {
  const isLarge = node.label.toLowerCase().includes('started') || node.label.toLowerCase().includes('contact')
  const cls = isLarge ? 'valoric-button valoric-button-lg' : 'valoric-button'
  return `    <button class="${cls}">${escapeHtml(node.label)}</button>`
}

function emitInput(node: Extract<NodeKind, { t: 'NInput' }>, state: FoldState | null): string {
  const value = state?.cells[node.cell]?.t === 'VStr' ? state.cells[node.cell] : null
  const valueAttr = value?.t === 'VStr' ? ` value="${escapeHtml(value.s)}"` : ''
  return `    <input class="valoric-input" placeholder="${escapeHtml(node.placeholder)}"${valueAttr} />`
}

function emitEach(node: Extract<NodeKind, { t: 'NEach' }>, state: FoldState | null): string {
  const cell = state?.cells[node.src]
  const items = cell?.t === 'VList' ? cell.items : []
  const rendered = items.map((item, i) => {
    const itemContent = node.kids.map((kid) => emitChild(kid, state, i)).join('\n')
    return `    <div class="valoric-each-item">${itemContent}</div>`
  }).join('\n')
  return `  <div class="valoric-each">\n${rendered}\n  </div>`
}

function emitImg(node: Extract<NodeKind, { t: 'NImg' }>): string {
  return `    <img class="valoric-img" src="${escapeHtml(node.src)}" alt="${escapeHtml(node.alt)}" />`
}

function emitScreen(node: Extract<NodeKind, { t: 'NScreen' }>, state: FoldState | null): string {
  const kids = node.kids.map((kid) => emitChild(kid, state)).join('\n')
  return `  <main class="valoric-screen">\n${kids}\n  </main>\n  <footer class="valoric-footer">Generated with Valoric</footer>`
}

function emitGrid(node: Extract<NodeKind, { t: 'NGrid' }>, state: FoldState | null): string {
  const cols = node.cols === 'c2' ? 2 : node.cols === 'c3' ? 3 : node.cols === 'c4' ? 4 : 6
  const gap = spaceToGap(node.gap)
  const kids = node.kids.map((kid) => emitChild(kid, state)).join('\n')

  // Detect if this is a pricing grid (3 cols, contains price-like content)
  const isPricing = cols === 3 && kids.includes('$')

  if (isPricing) {
    return `  <section class="valoric-pricing-grid" style="gap: ${gap};">\n${kids}\n  </section>`
  }

  // Features grid
  return `  <section class="valoric-features-grid" style="gap: ${gap};">\n${kids}\n  </section>`
}

function emitCheckout(node: Extract<NodeKind, { t: 'NCheckout' }>): string {
  return `    <button class="valoric-checkout">${escapeHtml(node.handler)}</button>`
}

function emitPath(_node: Extract<NodeKind, { t: 'NPath' }>): string {
  return `    <div class="valoric-path" style="width: 100%; min-height: 200px; background: #F5F5F5; border: 1px solid #E0E0E0; border-radius: 8px; display: flex; align-items: center; justify-content: center;"><span style="color: #8C8C8C; font-size: 0.875rem;">3D Path</span></div>`
}

function emitSurface(_node: Extract<NodeKind, { t: 'NSurface' }>): string {
  return `    <div class="valoric-surface" style="width: 100%; min-height: 200px; background: #F5F5F5; border: 1px solid #E0E0E0; border-radius: 8px; display: flex; align-items: center; justify-content: center;"><span style="color: #8C8C8C; font-size: 0.875rem;">3D Surface</span></div>`
}

// ---------------------------------------------------------------------------
// Child entry emission
// ---------------------------------------------------------------------------

function emitChild(child: ChildEntry, state: FoldState | null, _itemIndex?: number): string {
  return emitNode(child.k, state)
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function valToString(val: Val | undefined): string {
  if (!val) return ''
  switch (val.t) {
    case 'VInt': return String(val.i)
    case 'VFloat': return String(val.f)
    case 'VStr': return val.s
    case 'VBool': return val.b ? 'true' : 'false'
    case 'VList': return `[${val.items.length} items]`
    case 'VRec': return `{${Object.keys(val.fields).length} fields}`
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
