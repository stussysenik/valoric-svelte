// Emit — walks the IR tree into Svelte components.
// The IR is the source of truth; the Svelte tree is a projection.
// Exhaustive switch over NodeKind — adding a kind breaks this file at compile time.
//
// Faithful to kernel/emit/Emit.hx and valoric-flutter/lib/src/emit/emit.dart.

import type { NodeKind, ChildEntry, Val } from '$core/emit.js'
import type { FoldState } from './fold.js'

// A rendered node is a Svelte component descriptor.
export interface RenderedNode {
  readonly kind: string
  readonly tag: string
  readonly props: Record<string, unknown>
  readonly children: RenderedNode[]
  readonly style: Record<string, string>
  readonly classes: string[]
}

/**
 * Emit a NodeKind tree into RenderedNode descriptors.
 * This is the projection function: IR → UI.
 */
export function emitNode(
  node: NodeKind,
  state: FoldState | null,
  selectedId: string | null,
  nodeId: string,
): RenderedNode {
  switch (node.t) {
    case 'NStack':
      return emitStack(node, state, selectedId, nodeId)
    case 'NText':
      return emitText(node, state, nodeId)
    case 'NButton':
      return emitButton(node, state, nodeId)
    case 'NInput':
      return emitInput(node, state, nodeId)
    case 'NEach':
      return emitEach(node, state, selectedId, nodeId)
    case 'NImg':
      return emitImg(node, nodeId)
    case 'NScreen':
      return emitScreen(node, state, selectedId, nodeId)
    case 'NGrid':
      return emitGrid(node, state, selectedId, nodeId)
    case 'NCheckout':
      return emitCheckout(node, nodeId)
    case 'NPath':
      return emitPath(node, state, nodeId)
    case 'NSurface':
      return emitSurface(node, state, nodeId)
  }
}

function emitStack(
  node: Extract<NodeKind, { t: 'NStack' }>,
  state: FoldState | null,
  selectedId: string | null,
  nodeId: string,
): RenderedNode {
  const dir = node.dir === 'dh' ? 'row' : 'col'
  const gap = spaceToGap(node.gap)
  const isSelected = selectedId === nodeId

  return {
    kind: 'stack',
    tag: 'div',
    props: { dir, gap },
    children: node.kids.map((kid, i) => emitNode(kid.k, state, selectedId, kid.id)),
    style: {
      display: 'flex',
      flexDirection: dir === 'row' ? 'row' : 'column',
      gap,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '0.5rem',
      borderRadius: isSelected ? '4px' : '0',
      border: isSelected ? '2px solid #5C7CFF' : '2px solid transparent',
      cursor: 'pointer',
      transition: 'all 150ms ease',
    },
    classes: ['valoric-stack', `valoric-stack-${dir}`],
  }
}

function emitText(
  node: Extract<NodeKind, { t: 'NText' }>,
  state: FoldState | null,
  nodeId: string,
): RenderedNode {
  let content = node.content

  // If content is a cell reference (starts with $), look up the value.
  // Only resolve if the cell exists — otherwise treat as literal text (e.g. "$0/mo").
  if (content.startsWith('$') && state) {
    const cellId = content.slice(1)
    const val = state.cells[cellId]
    if (val !== undefined) content = valToString(val)
  }

  return {
    kind: 'text',
    tag: 'p',
    props: { content },
    children: [],
    style: {
      fontSize: '1rem',
      fontWeight: '400',
      color: '#141414',
      lineHeight: '1.5',
      margin: '0',
    },
    classes: ['valoric-text'],
  }
}

function emitButton(
  node: Extract<NodeKind, { t: 'NButton' }>,
  state: FoldState | null,
  nodeId: string,
): RenderedNode {
  return {
    kind: 'button',
    tag: 'button',
    props: { label: node.label, action: node.act },
    children: [],
    style: {
      padding: '0.5rem 1rem',
      fontSize: '1rem',
      fontWeight: '600',
      color: '#FFFFFF',
      backgroundColor: '#5C7CFF',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      transition: 'all 150ms ease',
      boxShadow: '0 1px 2px rgba(0,0,0,0.06)',
    },
    classes: ['valoric-button'],
  }
}

function emitInput(
  node: Extract<NodeKind, { t: 'NInput' }>,
  state: FoldState | null,
  nodeId: string,
): RenderedNode {
  const value = state?.cells[node.cell]?.t === 'VStr' ? state.cells[node.cell] : null

  return {
    kind: 'input',
    tag: 'input',
    props: { placeholder: node.placeholder, cell: node.cell, value },
    children: [],
    style: {
      padding: '0.5rem 0.75rem',
      fontSize: '1rem',
      color: '#141414',
      backgroundColor: '#FFFFFF',
      border: '1px solid #E0E0E0',
      borderRadius: '4px',
      outline: 'none',
      transition: 'all 150ms ease',
    },
    classes: ['valoric-input'],
  }
}

function emitEach(
  node: Extract<NodeKind, { t: 'NEach' }>,
  state: FoldState | null,
  selectedId: string | null,
  nodeId: string,
): RenderedNode {
  const cell = state?.cells[node.src]
  const items = cell?.t === 'VList' ? cell.items : []

  return {
    kind: 'each',
    tag: 'div',
    props: { src: node.src, itemCount: items.length },
    children: items.map((item: Val, i: number) => {
      // Render each child with the item as context
      return {
        kind: 'each-item',
        tag: 'div',
        props: { index: i, key: `${nodeId}__i${i}` },
        children: node.kids.map((kid) => emitNode(kid.k, state, selectedId, `${kid.id}__i${i}`)),
        style: { width: '100%' },
        classes: ['valoric-each-item'],
      }
    }),
    style: { display: 'flex', flexDirection: 'column', gap: '0.25rem', width: '100%' },
    classes: ['valoric-each'],
  }
}

function emitImg(
  node: Extract<NodeKind, { t: 'NImg' }>,
  nodeId: string,
): RenderedNode {
  return {
    kind: 'img',
    tag: 'img',
    props: { src: node.src, alt: node.alt },
    children: [],
    style: { maxWidth: '100%', height: 'auto', borderRadius: '4px' },
    classes: ['valoric-img'],
  }
}

function emitScreen(
  node: Extract<NodeKind, { t: 'NScreen' }>,
  state: FoldState | null,
  selectedId: string | null,
  nodeId: string,
): RenderedNode {
  return {
    kind: 'screen',
    tag: 'div',
    props: { title: node.title },
    children: node.kids.map((kid) => emitNode(kid.k, state, selectedId, kid.id)),
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      width: '100%',
      gap: '2rem',
      padding: '4rem',
    },
    classes: ['valoric-screen'],
  }
}

function emitGrid(
  node: Extract<NodeKind, { t: 'NGrid' }>,
  state: FoldState | null,
  selectedId: string | null,
  nodeId: string,
): RenderedNode {
  const cols = node.cols === 'c2' ? 2 : node.cols === 'c3' ? 3 : node.cols === 'c4' ? 4 : 6
  const gap = spaceToGap(node.gap)

  return {
    kind: 'grid',
    tag: 'div',
    props: { cols, gap },
    children: node.kids.map((kid) => emitNode(kid.k, state, selectedId, kid.id)),
    style: {
      display: 'grid',
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap,
      width: '100%',
    },
    classes: ['valoric-grid', `valoric-grid-c${cols}`],
  }
}

function emitCheckout(
  node: Extract<NodeKind, { t: 'NCheckout' }>,
  nodeId: string,
): RenderedNode {
  return {
    kind: 'checkout',
    tag: 'button',
    props: { handler: node.handler },
    children: [],
    style: {
      padding: '0.75rem 2rem',
      fontSize: '1.125rem',
      fontWeight: '600',
      color: '#FFFFFF',
      backgroundColor: '#14AE5C',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      transition: 'all 150ms ease',
    },
    classes: ['valoric-checkout'],
  }
}

function emitPath(
  node: Extract<NodeKind, { t: 'NPath' }>,
  state: FoldState | null,
  nodeId: string,
): RenderedNode {
  // The geometry fold evaluates the path node into a mesh.
  // For now, render a placeholder — the Three.js viewport handles the real render.
  return {
    kind: 'path',
    tag: 'div',
    props: { degree: node.degree },
    children: [],
    style: {
      width: '100%',
      minHeight: '200px',
      backgroundColor: '#F5F5F5',
      border: '1px solid #E0E0E0',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    classes: ['valoric-path'],
  }
}

function emitSurface(
  node: Extract<NodeKind, { t: 'NSurface' }>,
  state: FoldState | null,
  nodeId: string,
): RenderedNode {
  // The geometry fold evaluates the surface node into a mesh.
  // For now, render a placeholder — the Three.js viewport handles the real render.
  return {
    kind: 'surface',
    tag: 'div',
    props: { degreeU: node.degreeU, degreeV: node.degreeV },
    children: [],
    style: {
      width: '100%',
      minHeight: '200px',
      backgroundColor: '#F5F5F5',
      border: '1px solid #E0E0E0',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    classes: ['valoric-surface'],
  }
}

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

function spaceToGap(rank: string): string {
  switch (rank) {
    case 'micro': return '0.125rem'
    case 'inline': return '0.25rem'
    case 'within': return '0.5rem'
    case 'groupPad': return '0.75rem'
    case 'between': return '1rem'
    case 'sections': return '2rem'
    case 'page': return '4rem'
    default: return '1rem'
  }
}
