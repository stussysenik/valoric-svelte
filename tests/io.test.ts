// I/O tests — local-first save/load and HTML export.
// These prove the document round-trips through import/export without loss,
// and that malformed input is refused (never silently corrupted).

import { describe, it, expect } from 'vitest'
import { importDocument, type ImportResult } from '../src/lib/core/io.js'
import { parseApp } from '../src/lib/core/parse.js'
import { serializeApp } from '../src/lib/core/serialize.js'
import { counterTemplate } from '../src/lib/templates/counter.js'
import { landingTemplate } from '../src/lib/templates/landing.js'

describe('importDocument', () => {
  it('imports a valid serialized document', () => {
    const app = counterTemplate()
    const json = serializeApp(app)
    const result = importDocument(json)

    expect(result.ok).toBe(true)
    expect(result.app).toBeDefined()
    expect(result.app!.v).toBe(app.v)
    expect(result.app!.cells.length).toBe(app.cells.length)
  })

  it('refuses malformed JSON', () => {
    const result = importDocument('{ invalid json }')
    expect(result.ok).toBe(false)
    expect(result.error).toBeDefined()
  })

  it('refuses valid JSON that fails Gate 1', () => {
    const result = importDocument(JSON.stringify({ v: 1, cells: 'not-an-array', edges: [], root: {} }))
    expect(result.ok).toBe(false)
    expect(result.error).toContain('G1Shape')
  })

  it('refuses a document with invalid cell type', () => {
    const doc = {
      v: 1,
      cells: [{ id: 'x', ty: 'invalid-type' }],
      edges: [],
      root: { t: 'NText', content: 'hello' },
    }
    const result = importDocument(JSON.stringify(doc))
    expect(result.ok).toBe(false)
  })

  it('round-trips a complex document without loss', () => {
    const app = landingTemplate()
    const json = serializeApp(app)
    const result = importDocument(json)

    expect(result.ok).toBe(true)
    const reparsed = serializeApp(result.app!)
    expect(reparsed).toBe(json) // byte-identical round-trip
  })
})

describe('export + import integration', () => {
  it('serialize → import → serialize is identity', () => {
    const app = counterTemplate()
    const json1 = serializeApp(app)
    const imported = importDocument(json1)
    expect(imported.ok).toBe(true)
    const json2 = serializeApp(imported.app!)
    expect(json2).toBe(json1)
  })

  it('imported document can be parsed again', () => {
    const app = landingTemplate()
    const json = serializeApp(app)
    const imported = importDocument(json)
    expect(imported.ok).toBe(true)

    // Re-serialize and re-parse — should still be valid.
    const reJson = serializeApp(imported.app!)
    const reParsed = parseApp(reJson)
    expect(reParsed.ok).toBe(true)
  })
})
