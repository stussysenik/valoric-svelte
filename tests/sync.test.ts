// CRDT document store tests — offline persistence + conflict-free merge.
// These prove the local-first architecture: data survives reload, concurrent edits converge.

import { describe, it, expect } from 'vitest'
import * as Y from 'yjs'
import { YjsDocument, createYjsDocument } from '../src/lib/sync/yjs-doc.js'
import type { App } from '../src/lib/core/ir.js'

// A simple test app — note: Ty is a discriminated union { t: 'TInt' }, not a string
const testApp: App = {
  v: 1,
  cells: [
    { id: 'count', ty: { t: 'TInt' }, init: { t: 'VInt', i: 0 } },
    { id: 'name', ty: { t: 'TStr' }, init: { t: 'VStr', s: 'world' } },
  ],
  edges: [{ src: { t: 'SCell', id: 'count' }, dst: 'display' }],
  root: {
    t: 'NScreen',
    title: 'Counter',
    kids: [
      {
        id: 'header',
        pos: 'a',
        k: { t: 'NText', content: 'Hello' },
      },
      {
        id: 'btn',
        pos: 'b',
        k: {
          t: 'NButton',
          label: 'Increment',
          act: { t: 'AIncr', cell: 'count' },
        },
      },
    ],
  },
}

describe('YjsDocument', () => {
  it('converts App to Yjs and back', () => {
    const ydoc = createYjsDocument(testApp, undefined, false)
    const result = ydoc.getApp()
    expect(result.v).toBe(testApp.v)
    expect(result.cells.length).toBe(testApp.cells.length)
    expect(result.edges.length).toBe(testApp.edges.length)
    expect(result.root.t).toBe(testApp.root.t)
    ydoc.destroy()
  })

  it('roundtrips cells with types and init values', () => {
    const ydoc = createYjsDocument(testApp, undefined, false)
    const result = ydoc.getApp()
    expect(result.cells[0].id).toBe('count')
    expect(result.cells[0].ty).toEqual({ t: 'TInt' })
    expect(result.cells[0].init).toEqual({ t: 'VInt', i: 0 })
    expect(result.cells[1].id).toBe('name')
    expect(result.cells[1].ty).toEqual({ t: 'TStr' })
    expect(result.cells[1].init).toEqual({ t: 'VStr', s: 'world' })
    ydoc.destroy()
  })

  it('roundtrips nested node tree', () => {
    const ydoc = createYjsDocument(testApp, undefined, false)
    const result = ydoc.getApp()
    expect(result.root.t).toBe('NScreen')
    const root = result.root as Extract<App['root'], { t: 'NScreen' }>
    expect(root.kids.length).toBe(2)
    expect(root.kids[0].id).toBe('header')
    expect(root.kids[0].k.t).toBe('NText')
    expect(root.kids[1].k.t).toBe('NButton')
    ydoc.destroy()
  })

  it('roundtrips all node kinds', () => {
    const fullApp: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NStack',
        dir: 'dv',
        gap: 'within',
        kids: [
          { id: 'text', pos: 'a', k: { t: 'NText', content: 'Hello' } },
          { id: 'btn', pos: 'b', k: { t: 'NButton', label: 'Click', act: { t: 'ASet', cell: 'x', to: { t: 'VInt', i: 1 } } } },
          { id: 'input', pos: 'c', k: { t: 'NInput', cell: 'name', placeholder: 'Name' } },
          { id: 'img', pos: 'd', k: { t: 'NImg', src: 'test.png', alt: 'Test' } },
          { id: 'grid', pos: 'e', k: { t: 'NGrid', cols: 'c3', gap: 'within', kids: [] } },
          { id: 'checkout', pos: 'f', k: { t: 'NCheckout', handler: 'stripe' } },
        ],
      },
    }
    const ydoc = createYjsDocument(fullApp, undefined, false)
    const result = ydoc.getApp()
    const root = result.root as Extract<App['root'], { t: 'NStack' }>
    expect(root.kids.length).toBe(6)
    expect(root.kids[0].k.t).toBe('NText')
    expect(root.kids[1].k.t).toBe('NButton')
    expect(root.kids[2].k.t).toBe('NInput')
    expect(root.kids[3].k.t).toBe('NImg')
    expect(root.kids[4].k.t).toBe('NGrid')
    expect(root.kids[5].k.t).toBe('NCheckout')
    ydoc.destroy()
  })

  it('supports transactional updates', () => {
    const ydoc = createYjsDocument(testApp, undefined, false)
    const newApp = { ...testApp, v: 2 }
    ydoc.setApp(newApp)
    expect(ydoc.getApp().v).toBe(2)
    ydoc.destroy()
  })

  it('notifies observers on change', () => {
    const ydoc = createYjsDocument(testApp, undefined, false)
    let notified = false
    const unsub = ydoc.observe(() => { notified = true })
    const newApp = { ...testApp, v: 3 }
    ydoc.setApp(newApp)
    expect(notified).toBe(true)
    unsub()
    ydoc.destroy()
  })
})

describe('CRDT sync', () => {
  it('sync protocol: state vector + diff', () => {
    const doc1 = createYjsDocument(testApp, 'sync-test', false)

    // Fork doc2 from doc1 so they share the same Y.Map/Y.Array IDs
    const initialState = doc1.encodeState()
    const doc2 = new YjsDocument('sync-test-2', false)
    doc2.applyUpdate(initialState)

    // Doc1 makes a granular edit
    doc1.doc.transact(() => {
      doc1.appMap.set('v', 5)
    })

    // Doc2 requests missing updates using state vector
    const stateVector = doc2.getStateVector()
    const diff = Y.encodeStateAsUpdate(doc1.doc, stateVector)

    // Doc2 applies the diff
    doc2.applyUpdate(diff)

    // Both should now be in sync
    expect(doc2.getApp().v).toBe(5)

    doc1.destroy()
    doc2.destroy()
  })

  it('full state exchange converges two documents', () => {
    const doc1 = createYjsDocument(testApp, 'full-sync-test', false)

    // Fork doc2 from doc1
    const initialState = doc1.encodeState()
    const doc2 = new YjsDocument('full-sync-test-2', false)
    doc2.applyUpdate(initialState)

    // Doc1 makes a granular edit
    doc1.doc.transact(() => {
      doc1.appMap.set('v', 42)
    })

    // Doc2 makes a different edit
    doc2.doc.transact(() => {
      doc2.appMap.set('v', 99)
    })

    // Exchange full state (both directions)
    const update1 = doc1.encodeState()
    const update2 = doc2.encodeState()
    doc1.applyUpdate(update2)
    doc2.applyUpdate(update1)

    // Both should converge (last-writer-wins for same field)
    const app1 = doc1.getApp()
    const app2 = doc2.getApp()
    expect(app1.v).toBe(app2.v)

    doc1.destroy()
    doc2.destroy()
  })

  it('encodeState + applyUpdate round-trip', () => {
    const doc1 = createYjsDocument(testApp, 'roundtrip-test', false)

    // Make a granular edit
    doc1.doc.transact(() => {
      doc1.appMap.set('v', 99)
    })

    // Encode state and apply to a fresh document
    const state = doc1.encodeState()
    const doc2 = new YjsDocument('roundtrip-test-2', false)
    doc2.applyUpdate(state)

    // Both should have the same state
    expect(doc2.getApp().v).toBe(99)
    expect(doc2.getApp().cells.length).toBe(testApp.cells.length)

    doc1.destroy()
    doc2.destroy()
  })

  it('granular concurrent edits converge', () => {
    // Start with one document, then fork it (so shared types have same IDs)
    const doc1 = createYjsDocument(testApp, 'granular-test', false)

    // Fork: doc2 starts with doc1's full state (simulating two clients loading the same doc)
    const initialState = doc1.encodeState()
    const doc2 = new YjsDocument('granular-test-2', false)
    doc2.applyUpdate(initialState)

    // Doc1 edits v
    doc1.doc.transact(() => {
      doc1.appMap.set('v', 100)
    })

    // Doc2 edits a different field (cells)
    doc2.doc.transact(() => {
      const cells = doc2.appMap.get('cells') as Y.Array<Y.Map<unknown>>
      const newCell = new Y.Map()
      newCell.set('id', 'new-cell')
      newCell.set('ty', JSON.stringify({ t: 'TBool' }))
      cells.push([newCell])
    })

    // Exchange updates (both directions)
    const update1 = doc1.encodeState()
    const update2 = doc2.encodeState()
    doc1.applyUpdate(update2)
    doc2.applyUpdate(update1)

    // Both should have both edits
    const app1 = doc1.getApp()
    const app2 = doc2.getApp()

    // doc1's edit: v=100
    expect(app1.v).toBe(100)
    expect(app2.v).toBe(100)

    // doc2's edit: new cell
    expect(app1.cells.length).toBe(3)
    expect(app2.cells.length).toBe(3)
    expect(app1.cells[2].id).toBe('new-cell')

    doc1.destroy()
    doc2.destroy()
  })

  it('new client gets full state from existing client', () => {
    // Simulate: doc1 has data, doc2 is new
    const doc1 = createYjsDocument(testApp, 'new-client-test', false)

    // doc1 makes some edits
    doc1.doc.transact(() => {
      doc1.appMap.set('v', 77)
    })

    // doc2 joins: gets full state from doc1
    const fullState = doc1.encodeState()
    const doc2 = new YjsDocument('new-client-test-2', false)
    doc2.applyUpdate(fullState)

    // doc2 should have doc1's state
    expect(doc2.getApp().v).toBe(77)
    expect(doc2.getApp().cells.length).toBe(testApp.cells.length)
    expect(doc2.getApp().root.t).toBe('NScreen')

    doc1.destroy()
    doc2.destroy()
  })

  it('three-way sync converges all documents', () => {
    // Start with one document
    const doc1 = createYjsDocument(testApp, 'three-way-test', false)

    // Fork two more documents
    const initialState = doc1.encodeState()
    const doc2 = new YjsDocument('three-way-test-2', false)
    const doc3 = new YjsDocument('three-way-test-3', false)
    doc2.applyUpdate(initialState)
    doc3.applyUpdate(initialState)

    // Each doc makes a different edit
    doc1.doc.transact(() => { doc1.appMap.set('v', 1) })
    doc2.doc.transact(() => { doc2.appMap.set('v', 2) })
    doc3.doc.transact(() => { doc3.appMap.set('v', 3) })

    // Full gossip: each doc receives updates from all others
    doc1.applyUpdate(doc2.encodeState())
    doc1.applyUpdate(doc3.encodeState())
    doc2.applyUpdate(doc1.encodeState())
    doc2.applyUpdate(doc3.encodeState())
    doc3.applyUpdate(doc1.encodeState())
    doc3.applyUpdate(doc2.encodeState())

    // All should converge to the same value (last-writer-wins for same field)
    const v1 = doc1.getApp().v
    const v2 = doc2.getApp().v
    const v3 = doc3.getApp().v
    expect(v1).toBe(v2)
    expect(v2).toBe(v3)

    doc1.destroy()
    doc2.destroy()
    doc3.destroy()
  })
})
