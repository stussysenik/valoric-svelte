// CRDT document store — the local-first data layer.
//
// Architecture:
// - Yjs document (Y.Doc) is the source of truth
// - IR tree maps to nested Y.Maps (each node = Y.Map, kids = Y.Array<Y.Map>)
// - IndexedDB persists locally (survives reload, works offline)
// - Observable: subscribe to changes, sync to Svelte stores
//
// This is the moat: data lives on the user's disk. The server is a relay.

import * as Y from 'yjs'
import { IndexeddbPersistence } from 'y-indexeddb'
import type { App, NodeKind, ChildEntry, Cell, Cols, EdgeData, SpaceRank, Ty, Val } from '$core/ir.js'
import { CellId as CellIdCtor, NodeId as NodeIdCtor } from '$core/ids.js'

/**
 * CRDT document store for the Valoric IR.
 * Wraps a Y.Doc and provides typed accessors for the IR.
 */
export class YjsDocument {
  readonly doc: Y.Doc
  private readonly appMap: Y.Map<unknown>
  private readonly indexeddb: IndexeddbPersistence | null = null
  private readonly docName: string

  constructor(docName: string = 'valoric-doc', enablePersistence: boolean = true) {
    this.docName = docName
    this.doc = new Y.Doc()
    this.appMap = this.doc.getMap('app')
    this.indexeddb = enablePersistence ? new IndexeddbPersistence(docName, this.doc) : null
  }

  /** Wait for IndexedDB to load. */
  whenSynced(): Promise<void> {
    return new Promise((resolve) => {
      this.indexeddb?.once('synced', resolve)
      // If no IndexedDB, resolve immediately
      if (!this.indexeddb) resolve()
    })
  }

  /** Destroy the document and cleanup. */
  destroy(): void {
    this.indexeddb?.destroy()
    this.doc.destroy()
  }

  // ---------------------------------------------------------------------------
  // App-level accessors
  // ---------------------------------------------------------------------------

  /** Set the entire IR app. Transactional: one atomic update. */
  setApp(app: App): void {
    this.doc.transact(() => {
      this.appMap.set('v', app.v)
      this.setCells(app.cells)
      this.setEdges(app.edges)
      this.setRoot(app.root)
    })
  }

  /** Get the entire IR app. */
  getApp(): App {
    return {
      v: (this.appMap.get('v') as number) ?? 1,
      cells: this.getCells(),
      edges: this.getEdges(),
      root: this.getRoot(),
    }
  }

  // ---------------------------------------------------------------------------
  // Cells
  // ---------------------------------------------------------------------------

  private get cellsArray(): Y.Array<Y.Map<unknown>> {
    let arr = this.appMap.get('cells') as Y.Array<Y.Map<unknown>> | undefined
    if (!arr) {
      arr = new Y.Array()
      this.appMap.set('cells', arr)
    }
    return arr
  }

  private setCells(cells: Cell[]): void {
    const arr = this.cellsArray
    arr.delete(0, arr.length)
    for (const cell of cells) {
      arr.push([this.cellToYMap(cell)])
    }
  }

  private getCells(): Cell[] {
    const arr = this.cellsArray
    const cells: Cell[] = []
    for (let i = 0; i < arr.length; i++) {
      const ymap = arr.get(i)
      cells.push(this.cellFromYMap(ymap))
    }
    return cells
  }

  private cellToYMap(cell: Cell): Y.Map<unknown> {
    const ymap = new Y.Map()
    ymap.set('id', cell.id)
    ymap.set('ty', JSON.stringify(cell.ty))
    if (cell.init !== undefined) ymap.set('init', JSON.stringify(cell.init))
    if (cell.from !== undefined) ymap.set('from', JSON.stringify(cell.from))
    return ymap
  }

  private cellFromYMap(ymap: Y.Map<unknown>): Cell {
    const cell: Record<string, unknown> = {
      id: ymap.get('id') as string,
      ty: JSON.parse(ymap.get('ty') as string),
    }
    if (ymap.has('init')) cell.init = JSON.parse(ymap.get('init') as string)
    if (ymap.has('from')) cell.from = JSON.parse(ymap.get('from') as string)
    return cell as unknown as Cell
  }

  // ---------------------------------------------------------------------------
  // Edges
  // ---------------------------------------------------------------------------

  private get edgesArray(): Y.Array<Y.Map<unknown>> {
    let arr = this.appMap.get('edges') as Y.Array<Y.Map<unknown>> | undefined
    if (!arr) {
      arr = new Y.Array()
      this.appMap.set('edges', arr)
    }
    return arr
  }

  private setEdges(edges: EdgeData[]): void {
    const arr = this.edgesArray
    arr.delete(0, arr.length)
    for (const edge of edges) {
      arr.push([this.edgeToYMap(edge)])
    }
  }

  private getEdges(): EdgeData[] {
    const arr = this.edgesArray
    const edges: EdgeData[] = []
    for (let i = 0; i < arr.length; i++) {
      const ymap = arr.get(i)
      edges.push(this.edgeFromYMap(ymap))
    }
    return edges
  }

  private edgeToYMap(edge: EdgeData): Y.Map<unknown> {
    const ymap = new Y.Map()
    ymap.set('src', JSON.stringify(edge.src))
    ymap.set('dst', edge.dst)
    return ymap
  }

  private edgeFromYMap(ymap: Y.Map<unknown>): EdgeData {
    return {
      src: JSON.parse(ymap.get('src') as string),
      dst: ymap.get('dst') as string,
    }
  }

  // ---------------------------------------------------------------------------
  // Root node (recursive)
  // ---------------------------------------------------------------------------

  private setRoot(node: NodeKind): void {
    const ymap = this.nodeKindToYMap(node)
    this.appMap.set('root', ymap)
  }

  private getRoot(): NodeKind {
    const ymap = this.appMap.get('root') as Y.Map<unknown>
    return this.nodeKindFromYMap(ymap)
  }

  /**
   * Recursively convert NodeKind to Y.Map.
   * Each node is a Y.Map with 't' discriminant + variant fields.
   * 'kids' is a Y.Array of ChildEntry Y.Maps.
   */
  private nodeKindToYMap(node: NodeKind): Y.Map<unknown> {
    const ymap = new Y.Map()
    ymap.set('t', node.t)

    switch (node.t) {
      case 'NStack':
        ymap.set('dir', node.dir)
        ymap.set('gap', node.gap)
        ymap.set('kids', this.childEntriesToYArray(node.kids))
        break
      case 'NText':
        ymap.set('content', node.content)
        break
      case 'NButton':
        ymap.set('label', node.label)
        ymap.set('act', JSON.stringify(node.act))
        break
      case 'NInput':
        ymap.set('cell', node.cell)
        ymap.set('placeholder', node.placeholder)
        break
      case 'NEach':
        ymap.set('src', node.src)
        ymap.set('kids', this.childEntriesToYArray(node.kids))
        break
      case 'NImg':
        ymap.set('src', node.src)
        ymap.set('alt', node.alt)
        break
      case 'NScreen':
        ymap.set('title', node.title)
        ymap.set('kids', this.childEntriesToYArray(node.kids))
        break
      case 'NGrid':
        ymap.set('cols', node.cols)
        ymap.set('gap', node.gap)
        ymap.set('kids', this.childEntriesToYArray(node.kids))
        break
      case 'NCheckout':
        ymap.set('handler', node.handler)
        break
    }

    return ymap
  }

  private nodeKindFromYMap(ymap: Y.Map<unknown>): NodeKind {
    const t = ymap.get('t') as string
    switch (t) {
      case 'NStack':
        return {
          t: 'NStack',
          dir: ymap.get('dir') as never,
          gap: ymap.get('gap') as never,
          kids: this.childEntriesFromYArray(ymap.get('kids') as Y.Array<Y.Map<unknown>>),
        }
      case 'NText':
        return { t: 'NText', content: ymap.get('content') as string }
      case 'NButton':
        return {
          t: 'NButton',
          label: ymap.get('label') as string,
          act: JSON.parse(ymap.get('act') as string),
        }
      case 'NInput':
        return {
          t: 'NInput',
          cell: CellIdCtor(ymap.get('cell') as string),
          placeholder: ymap.get('placeholder') as string,
        }
      case 'NEach':
        return {
          t: 'NEach',
          src: CellIdCtor(ymap.get('src') as string),
          kids: this.childEntriesFromYArray(ymap.get('kids') as Y.Array<Y.Map<unknown>>),
        }
      case 'NImg':
        return { t: 'NImg', src: ymap.get('src') as string, alt: ymap.get('alt') as string }
      case 'NScreen':
        return {
          t: 'NScreen',
          title: ymap.get('title') as string,
          kids: this.childEntriesFromYArray(ymap.get('kids') as Y.Array<Y.Map<unknown>>),
        }
      case 'NGrid':
        return {
          t: 'NGrid',
          cols: ymap.get('cols') as unknown as Cols,
          gap: ymap.get('gap') as unknown as SpaceRank,
          kids: this.childEntriesFromYArray(ymap.get('kids') as Y.Array<Y.Map<unknown>>),
        }
      case 'NCheckout':
        return { t: 'NCheckout', handler: ymap.get('handler') as string }
      default:
        throw new Error(`unknown node kind: ${t}`)
    }
  }

  private childEntriesToYArray(kids: ChildEntry[]): Y.Array<Y.Map<unknown>> {
    const arr = new Y.Array<Y.Map<unknown>>()
    const ymaps = kids.map((kid) => {
      const ymap = new Y.Map()
      ymap.set('id', kid.id)
      ymap.set('pos', kid.pos)
      ymap.set('k', this.nodeKindToYMap(kid.k))
      return ymap
    })
    arr.push(ymaps)
    return arr
  }

  private childEntriesFromYArray(arr: Y.Array<Y.Map<unknown>>): ChildEntry[] {
    const kids: ChildEntry[] = []
    for (let i = 0; i < arr.length; i++) {
      const ymap = arr.get(i)
      kids.push({
        id: NodeIdCtor(ymap.get('id') as string),
        pos: ymap.get('pos') as string,
        k: this.nodeKindFromYMap(ymap.get('k') as Y.Map<unknown>),
      })
    }
    return kids
  }

  // ---------------------------------------------------------------------------
  // Observation
  // ---------------------------------------------------------------------------

  /**
   * Subscribe to document changes.
   * Returns an unsubscribe function.
   */
  observe(fn: () => void): () => void {
    const handler = () => fn()
    this.appMap.observeDeep(handler)
    return () => this.appMap.unobserveDeep(handler)
  }

  /**
   * Subscribe to Yjs updates (for sync).
   * Returns the update function to apply remote updates.
   */
  onUpdate(fn: (update: Uint8Array, origin: unknown) => void): () => void {
    this.doc.on('update', fn)
    return () => this.doc.off('update', fn)
  }

  /** Apply a remote Yjs update. */
  applyUpdate(update: Uint8Array, origin?: unknown): void {
    Y.applyUpdate(this.doc, update, origin)
  }

  /** Encode the full document state as an update. */
  encodeState(): Uint8Array {
    return Y.encodeStateAsUpdate(this.doc)
  }

  /** Get the current vector clock (for sync). */
  getStateVector(): Uint8Array {
    return Y.encodeStateVector(this.doc)
  }
}

/**
 * Create a YjsDocument from an existing App.
 * @param app - the initial IR app
 * @param docName - unique name for this document (used for IndexedDB persistence)
 * @param enablePersistence - whether to enable IndexedDB persistence (default: true)
 */
export function createYjsDocument(app: App, docName?: string, enablePersistence?: boolean): YjsDocument {
  const ydoc = new YjsDocument(docName, enablePersistence)
  ydoc.setApp(app)
  return ydoc
}
