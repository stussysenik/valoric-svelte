// Edit — pure IR mutations. Every edit returns a new tree.
// No mutation in place. The document store replaces the root.

import type { App, NodeKind, ChildEntry, SpaceRank, Dir, NodeId } from '$core/ir.js'
import { NodeId as NodeIdCtor, CellId as CellIdCtor } from '$core/ids.js'

// ---------------------------------------------------------------------------
// ID generation
// ---------------------------------------------------------------------------

let idCounter = 0

/** Generate a unique node id. */
export function generateId(prefix: string = 'node'): NodeId {
  idCounter += 1
  const ts = Date.now().toString(36)
  return NodeIdCtor(`${prefix}-${ts}-${idCounter}`)
}

// ---------------------------------------------------------------------------
// Node creation
// ---------------------------------------------------------------------------

/** Default node constructors for each kind. */
export function defaultNode(kind: string): NodeKind {
  switch (kind) {
    case 'NStack':
      return { t: 'NStack', dir: 'dv', gap: 'between', kids: [] }
    case 'NText':
      return { t: 'NText', content: 'New text' }
    case 'NButton':
      return { t: 'NButton', label: 'Button', act: { t: 'AIncr', cell: CellIdCtor('root') } }
    case 'NInput':
      return { t: 'NInput', cell: CellIdCtor('root'), placeholder: 'Type here...' }
    case 'NImg':
      return { t: 'NImg', src: 'https://placehold.co/200x120?text=Image', alt: 'Image' }
    case 'NGrid':
      return { t: 'NGrid', cols: 'c2', gap: 'between', kids: [] }
    default:
      return { t: 'NText', content: 'New node' }
  }
}

/**
 * Add a new node to the screen root. Returns a new tree.
 * The node is appended as a child of the root with a generated id.
 */
export function addNode(app: App, kind: string, x: number = 100, y: number = 100): App {
  const id = generateId(kind.toLowerCase().slice(1))
  const node = defaultNode(kind)
  if (app.root.t !== 'NScreen') return app
  const entry: ChildEntry = { id, pos: nextPos(app.root.kids), k: node }
  return {
    ...app,
    root: {
      ...app.root,
      kids: [...app.root.kids, entry],
    },
  }
}

function nextPos(kids: ChildEntry[]): string {
  // Simple position: 'a', 'b', 'c', ...
  const code = 'a'.charCodeAt(0) + kids.length
  return String.fromCharCode(code)
}

/**
 * Remove a node by id from the tree. Returns a new tree.
 */
export function removeNode(app: App, id: string): App {
  if (app.root.t === 'NScreen' && id === 'root') return app
  const newRoot = removeChild(app.root, id)
  return newRoot === app.root ? app : { ...app, root: newRoot }
}

function removeChild(node: NodeKind, id: string): NodeKind {
  const kids = kidsOf(node)
  if (!kids) return node
  const idx = kids.findIndex((kid) => kid.id === id)
  if (idx !== -1) {
    const newKids = [...kids.slice(0, idx), ...kids.slice(idx + 1)]
    return setKids(node, newKids)
  }
  // Recurse into children
  let changed = false
  const newKids: ChildEntry[] = kids.map((kid) => {
    const newK = removeChild(kid.k, id)
    if (newK !== kid.k) changed = true
    return { ...kid, k: newK }
  })
  if (!changed) return node
  return setKids(node, newKids)
}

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

/**
 * Re-parent `nodeId` under `newParentId` ('root' = screen). IR-true: the node
 * is extracted from its current location and appended to the target's kids with
 * a fresh pos. Cycle-safe (refuses to move a node into its own subtree) and
 * refuses leaf targets. Returns the same tree when the move is a no-op.
 */
export function moveToParent(app: App, nodeId: string, newParentId: string): App {
  if (nodeId === newParentId) return app
  const moved = findNode(app.root, nodeId)
  if (!moved) return app
  if (newParentId !== 'root') {
    const parent = findNode(app.root, newParentId)
    if (!parent || kidsOf(parent) === null) return app
  } else if (app.root.t !== 'NScreen') {
    return app
  }
  // Cycle guard: newParentId must not be within the moved node's own subtree.
  if (subtreeContains(moved, newParentId)) return app

  const { tree: without, entry } = extractChild(app.root, nodeId)
  if (!entry) return app
  const root = insertChild(without, newParentId, entry)
  return { ...app, root }
}

/** Does the subtree at `node` contain a child with the given id? */
function subtreeContains(node: NodeKind, id: string): boolean {
  const kids = kidsOf(node)
  if (!kids) return false
  for (const kid of kids) {
    if (kid.id === id) return true
    if (subtreeContains(kid.k, id)) return true
  }
  return false
}

/** Remove the child matching `id`, returning the rebuilt tree plus the entry. */
function extractChild(node: NodeKind, id: string): { tree: NodeKind; entry: ChildEntry | null } {
  const kids = kidsOf(node)
  if (!kids) return { tree: node, entry: null }
  const idx = kids.findIndex((kid) => kid.id === id)
  if (idx !== -1) {
    return { tree: setKids(node, [...kids.slice(0, idx), ...kids.slice(idx + 1)]), entry: kids[idx]! }
  }
  let found: ChildEntry | null = null
  const newKids = kids.map((kid) => {
    if (found) return kid
    const res = extractChild(kid.k, id)
    if (res.entry) {
      found = res.entry
      return { ...kid, k: res.tree }
    }
    return kid
  })
  if (!found) return { tree: node, entry: null }
  return { tree: setKids(node, newKids), entry: found }
}

/** Append `entry` (with a fresh pos) to the kids of the node identified by targetId ('root' = screen). */
function insertChild(node: NodeKind, targetId: string, entry: ChildEntry): NodeKind {
  if (targetId === 'root') {
    if (node.t !== 'NScreen') return node
    return { ...node, kids: [...node.kids, { ...entry, pos: nextPos(node.kids) }] }
  }
  return mapChild(node, targetId, (n) => {
    const kids = kidsOf(n)
    if (!kids) return n
    return setKids(n, [...kids, { ...entry, pos: nextPos(kids) }])
  })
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
