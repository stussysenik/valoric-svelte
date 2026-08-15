// Emit HTML — walks the IR tree into production-ready HTML + CSS.
// The IR is the source of truth; the HTML is a projection.
// Exhaustive switch over NodeKind — adding a kind breaks this file at compile time.
//
// This is the design-to-code moat: the IR's emit target is product code,
// not just a picture. The output is a self-contained HTML document that
// uses CSS custom properties derived from the design tokens.

import type { NodeKind, ChildEntry, Val, Role } from './ir.js'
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
  const body = emitNode(root, state, 'root')
  const css = generateCss()
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Valoric Export</title>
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
  const lines: string[] = []

  // Reset
  lines.push('*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }')
  lines.push(`body { font-family: ${TOKENS_FONT}; font-size: 16px; color: ${TOKENS.ink[100]}; background: ${TOKENS.paper[0]}; line-height: 1.5; -webkit-font-smoothing: antialiased; }`)

  // Token variables
  lines.push(':root {')
  lines.push(`  --ink-100: ${TOKENS.ink[100]};`)
  lines.push(`  --ink-70: ${TOKENS.ink[70]};`)
  lines.push(`  --ink-50: ${TOKENS.ink[50]};`)
  lines.push(`  --paper-0: ${TOKENS.paper[0]};`)
  lines.push(`  --paper-20: ${TOKENS.paper[20]};`)
  lines.push(`  --paper-40: ${TOKENS.paper[40]};`)
  lines.push(`  --blue-60: ${TOKENS.blue[60]};`)
  lines.push(`  --blue-10: ${TOKENS.blue[10]};`)
  lines.push(`  --green-60: ${TOKENS.green[60]};`)
  lines.push(`  --red-60: ${TOKENS.red[60]};`)
  lines.push('}')

  // Layout utilities
  lines.push('.valoric-stack { display: flex; }')
  lines.push('.valoric-stack-row { flex-direction: row; }')
  lines.push('.valoric-stack-col { flex-direction: column; }')
  lines.push('.valoric-grid { display: grid; }')
  lines.push('.valoric-text { font-size: 1rem; font-weight: 400; color: var(--ink-100); line-height: 1.5; }')
  lines.push('.valoric-button { display: inline-flex; align-items: center; justify-content: center; padding: 0.5rem 1rem; font-size: 1rem; font-weight: 600; color: #FFFFFF; background: var(--blue-60); border: none; border-radius: 4px; cursor: pointer; transition: all 150ms ease; text-decoration: none; }')
  lines.push('.valoric-button:hover { opacity: 0.9; }')
  lines.push('.valoric-input { padding: 0.5rem 0.75rem; font-size: 1rem; color: var(--ink-100); background: #FFFFFF; border: 1px solid var(--paper-40); border-radius: 4px; outline: none; width: 100%; }')
  lines.push('.valoric-input:focus { border-color: var(--blue-60); box-shadow: 0 0 0 2px var(--blue-10); }')
  lines.push('.valoric-img { max-width: 100%; height: auto; border-radius: 4px; }')
  lines.push('.valoric-checkout { display: inline-flex; align-items: center; justify-content: center; padding: 0.75rem 2rem; font-size: 1.125rem; font-weight: 600; color: #FFFFFF; background: var(--green-60); border: none; border-radius: 6px; cursor: pointer; transition: all 150ms ease; }')
  lines.push('.valoric-screen { display: flex; flex-direction: column; align-items: center; min-height: 100vh; width: 100%; }')
  lines.push('.valoric-each-item { width: 100%; }')

  return lines.join('\n')
}

const TOKENS_FONT = "'SF Pro Text', system-ui, -apple-system, sans-serif"

// ---------------------------------------------------------------------------
// Node emission — exhaustive over NodeKind
// ---------------------------------------------------------------------------

function emitNode(node: NodeKind, state: FoldState | null, nodeId: string): string {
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
  const style = `display: flex; flex-direction: ${dir === 'row' ? 'row' : 'column'}; gap: ${gap}; align-items: center; justify-content: center; padding: 0.5rem;`
  const kids = node.kids.map((kid) => emitChild(kid, state)).join('\n')
  return `  <div class="valoric-stack valoric-stack-${dir}" style="${style}">\n${kids}\n  </div>`
}

function emitText(node: Extract<NodeKind, { t: 'NText' }>, state: FoldState | null): string {
  let content = node.content
  if (content.startsWith('$') && state) {
    const cellId = content.slice(1)
    // Only resolve if the cell exists — otherwise treat as literal text (e.g. "$0/mo")
    if (state.cells[cellId] !== undefined) {
      content = valToString(state.cells[cellId])
    }
  }
  return `    <p class="valoric-text">${escapeHtml(content)}</p>`
}

function emitButton(node: Extract<NodeKind, { t: 'NButton' }>): string {
  return `    <button class="valoric-button">${escapeHtml(node.label)}</button>`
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
  const style = 'display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; width: 100%; gap: 2rem; padding: 4rem;'
  const kids = node.kids.map((kid) => emitChild(kid, state)).join('\n')
  return `  <section class="valoric-screen" style="${style}">\n${kids}\n  </section>`
}

function emitGrid(node: Extract<NodeKind, { t: 'NGrid' }>, state: FoldState | null): string {
  const cols = node.cols === 'c2' ? 2 : node.cols === 'c3' ? 3 : node.cols === 'c4' ? 4 : 6
  const gap = spaceToGap(node.gap)
  const style = `display: grid; grid-template-columns: repeat(${cols}, 1fr); gap: ${gap}; width: 100%;`
  const kids = node.kids.map((kid) => emitChild(kid, state)).join('\n')
  return `  <div class="valoric-grid valoric-grid-c${cols}" style="${style}">\n${kids}\n  </div>`
}

function emitCheckout(node: Extract<NodeKind, { t: 'NCheckout' }>): string {
  return `    <button class="valoric-checkout">Checkout</button>`
}

function emitPath(_node: Extract<NodeKind, { t: 'NPath' }>): string {
  return `    <div class="valoric-path" style="width: 100%; min-height: 200px; background: #F5F5F5; border: 1px solid #E0E0E0; border-radius: 4px; display: flex; align-items: center; justify-content: center;"><span style="color: #8C8C8C; font-size: 0.875rem;">3D Path</span></div>`
}

function emitSurface(_node: Extract<NodeKind, { t: 'NSurface' }>): string {
  return `    <div class="valoric-surface" style="width: 100%; min-height: 200px; background: #F5F5F5; border: 1px solid #E0E0E0; border-radius: 4px; display: flex; align-items: center; justify-content: center;"><span style="color: #8C8C8C; font-size: 0.875rem;">3D Surface</span></div>`
}

// ---------------------------------------------------------------------------
// Child entry emission
// ---------------------------------------------------------------------------

function emitChild(child: ChildEntry, state: FoldState | null, _itemIndex?: number): string {
  return emitNode(child.k, state, child.id)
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
