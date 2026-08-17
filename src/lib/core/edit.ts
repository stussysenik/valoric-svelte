// Edit — pure IR mutations. Every edit returns a new tree.
// No mutation in place. The document store replaces the root.

import type { App, NodeKind, ChildEntry, SpaceRank, Dir } from '$core/ir.js'

/**
 * Transform the node at `id` using `fn`. Returns a new tree.
 * If the node is not found, returns the original tree.
 */
export function mapNode(app: App, id: string, fn: (n: NodeKind) => NodeKind): App {
  if (app.root.t === 'NScreen' && id === 'root') {
    return { ...app, root: fn(app.root) }
  }
  const newRoot = mapChild(app.root, id, fn)
  return newRoot === app.root ? app : { ...app, root: newRoot }
}

function mapChild(node: NodeKind, id: string, fn: (n: NodeKind) => NodeKind): NodeKind {
  // Check if any child matches
  const kids = kidsOf(node)
  if (!kids) return node

  let changed = false
  const newKids: ChildEntry[] = kids.map((kid) => {
    if (kid.id === id) {
      changed = true
      return { ...kid, k: fn(kid.k) }
    }
    const newK = mapChild(kid.k, id, fn)
    if (newK !== kid.k) changed = true
    return { ...kid, k: newK }
  })

  if (!changed) return node
  return setKids(node, newKids)
}

function kidsOf(n: NodeKind): ChildEntry[] | null {
  switch (n.t) {
    case 'NStack':
    case 'NGrid':
    case 'NEach':
    case 'NScreen':
      return n.kids
    default:
      return null
  }
}

function setKids(n: NodeKind, kids: ChildEntry[]): NodeKind {
  switch (n.t) {
    case 'NStack':
      return { ...n, kids }
    case 'NGrid':
      return { ...n, kids }
    case 'NEach':
      return { ...n, kids }
    case 'NScreen':
      return { ...n, kids }
    default:
      return n
  }
}

// --- Convenience edits ---

export function setTextContent(app: App, id: string, content: string): App {
  return mapNode(app, id, (n) =>
    n.t === 'NText' ? { ...n, content } : n
  )
}

export function setButtonLabel(app: App, id: string, label: string): App {
  return mapNode(app, id, (n) =>
    n.t === 'NButton' ? { ...n, label } : n
  )
}

export function setStackDir(app: App, id: string, dir: Dir): App {
  return mapNode(app, id, (n) =>
    n.t === 'NStack' ? { ...n, dir } : n
  )
}

export function setStackGap(app: App, id: string, gap: SpaceRank): App {
  return mapNode(app, id, (n) =>
    n.t === 'NStack' ? { ...n, gap } : n
  )
}

/**
 * Find a node by id in the tree. Returns null if not found.
 */
export function findNode(node: NodeKind, id: string): NodeKind | null {
  if (id === 'root') return node
  const kids = kidsOf(node)
  if (!kids) return null
  for (const kid of kids) {
    if (kid.id === id) return kid.k
    const found = findNode(kid.k, id)
    if (found) return found
  }
  return null
}

/**
 * Collect all nodes with their ids into a flat list for the tree view.
 */
export function flattenNodes(node: NodeKind, id: string = 'root', depth: number = 0): Array<{ id: string; kind: 'NStack' | 'NText' | 'NButton' | 'NInput' | 'NEach' | 'NImg' | 'NScreen' | 'NGrid' | 'NCheckout' | 'NPath' | 'NSurface'; depth: number; label: string }> {
  const label = nodeLabel(node)
  const self = [{ id, kind: node.t, depth, label }]
  const kids = kidsOf(node)
  if (kids) {
    for (const kid of kids) {
      self.push(...flattenNodes(kid.k, kid.id, depth + 1))
    }
  }
  return self
}

function nodeLabel(n: NodeKind): string {
  switch (n.t) {
    case 'NText':
      return n.content.slice(0, 24) || 'text'
    case 'NButton':
      return n.label || 'button'
    case 'NStack':
      return 'stack'
    case 'NGrid':
      return 'grid'
    case 'NScreen':
      return n.title || 'screen'
    case 'NInput':
      return n.placeholder || 'input'
    case 'NImg':
      return n.alt || 'image'
    case 'NEach':
      return 'each'
    case 'NCheckout':
      return 'checkout'
    default:
      return n.t
  }
}
