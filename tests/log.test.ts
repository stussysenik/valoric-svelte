import { describe, it, expect, beforeEach } from 'vitest'
import { get } from 'svelte/store'
import { log, record, clearLog, logCount, exportLog, type Op } from '../src/lib/stores/log.js'

beforeEach(() => clearLog())

describe('activity log', () => {
  it('records an entry with actor, op, summary', () => {
    record('add', 'node-1', 'Added a Text block', { a: 'human' })
    const entries = get(log)
    expect(entries).toHaveLength(1)
    expect(entries[0]).toMatchObject({ op: 'add', target: 'node-1', a: 'human', summary: 'Added a Text block' })
    expect(entries[0].seq).toBe(0)
  })

  it('auto-sequences entries', () => {
    record('add', 'a', 'first')
    record('add', 'b', 'second')
    const entries = get(log)
    expect(entries.map((e) => e.seq)).toEqual([0, 1])
  })

  it('only sets before/after when provided (no undefined keys)', () => {
    record('edit', 'n', 'Renamed', { before: 'Old', after: 'New' })
    record('add', 'n2', 'Added')
    const [edit, add] = get(log)
    expect(edit).toHaveProperty('before', 'Old')
    expect(edit).toHaveProperty('after', 'New')
    expect('before' in add).toBe(false)
    expect('after' in add).toBe(false)
  })

  it('logCount tracks length reactively', () => {
    record('add', 'a', 'a')
    record('remove', 'b', 'b')
    expect(get(logCount)).toBe(2)
  })

  it('clearLog resets seq and entries', () => {
    record('add', 'a', 'a')
    clearLog()
    expect(get(log)).toHaveLength(0)
    record('add', 'b', 'b')
    expect(get(log)[0].seq).toBe(0)
  })

  it('exportLog serializes all entries', () => {
    record('status', 'status', 'Submitted for review', { a: 'human' })
    const json = JSON.parse(exportLog())
    expect(json).toHaveLength(1)
    expect(json[0].op).toBe('status')
  })

  it('defaults actor to human', () => {
    record('add', 'x', 'x')
    expect(get(log)[0].a).toBe('human')
  })
})
