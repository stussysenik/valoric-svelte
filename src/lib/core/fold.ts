// Fold — state = fold(events). Pure, deterministic, replayable.
// The fold is the single source of truth. Every projection reads from it.
//
// Purity: fold never mutates its inputs and returns a deeply-immutable state.
// The working cell/slot maps are mutable locals scoped inside fold(); the
// returned FoldState is frozen at the type level (readonly everywhere), so a
// consumer cannot observe mutation. This is a standard transient-fold pattern:
// local mutation for O(1) per event, an immutable result.
//
// Determinism: fold is a left-reduce over an ORDERED log, so same events in the
// same order → same state, always. It is NOT order-independent: the events are
// not commutative (two ASet to the same cell, AIncr then ASet), so shuffling the
// log changes the result. That is correct — the log is a total order, and
// "replay" means deterministic replay, not CRDT convergence.

import { type App, type Ty, type Val, type ActionData, type Expr, type Step } from './ir.js'
import { type ValoricEvent } from './events.js'
import { evalExpr, type Rt } from './eval.js'

export interface FoldState {
  readonly app: App
  readonly cells: Readonly<Record<string, Val>>
  readonly slots: Readonly<Record<string, string>>
  readonly head: number
}

/** Fold an ordered event log into an immutable state. */
export function fold(events: ValoricEvent[], app: App): FoldState {
  const cells: Record<string, Val> = {}
  const slots: Record<string, string> = {}
  const cellTy: Record<string, Ty> = {}

  // Seed cells from app definition.
  for (const c of app.cells) {
    cellTy[c.id] = c.ty
    cells[c.id] = c.init ?? zero(c.ty)
  }

  const rt: Rt = { app, cells, cellTy }

  // Apply each event in order.
  let head = 0
  for (const e of events) {
    applyEvent(rt, e)
    head = e.i
  }

  return { app, cells, slots, head }
}

function zero(ty: Ty): Val {
  switch (ty.t) {
    case 'TInt':
      return { t: 'VInt', i: 0 }
    case 'TFloat':
      return { t: 'VFloat', f: 0 }
    case 'TStr':
      return { t: 'VStr', s: '' }
    case 'TBool':
      return { t: 'VBool', b: false }
    case 'TList':
      return { t: 'VList', of: ty.of, items: [] }
    case 'TRec':
      return { t: 'VRec', fields: {} }
  }
}

function applyEvent(rt: Rt, e: ValoricEvent): void {
  switch (e.k) {
    case 'key': {
      // Key event: update a cell value.
      rt.cells[e.p.cell] = e.p.val
      break
    }
    case 'pointer': {
      // Pointer event: trigger an action.
      applyAction(rt, e.p.action)
      break
    }
  }
}

function applyAction(rt: Rt, action: ActionData): void {
  switch (action.t) {
    case 'ASet': {
      rt.cells[action.cell] = action.to
      break
    }
    case 'AIncr': {
      const v = rt.cells[action.cell]
      if (v?.t === 'VInt') rt.cells[action.cell] = { t: 'VInt', i: v.i + 1 }
      break
    }
    case 'AToggle': {
      const v = rt.cells[action.path.root]
      if (v?.t === 'VBool') rt.cells[action.path.root] = { t: 'VBool', b: !v.b }
      break
    }
    case 'AAppend': {
      // Append a record (built from evaluated fields) to a list cell.
      const list = rt.cells[action.list]
      if (list?.t === 'VList') {
        const fields: Record<string, Val> = {}
        for (const f of action.fields) fields[f.name] = evalExpr(f.from, rt)
        rt.cells[action.list] = { t: 'VList', of: list.of, items: [...list.items, { t: 'VRec', fields }] }
      }
      break
    }
    case 'ADrop': {
      // Drop the item a key expression resolves to from a list cell.
      const list = rt.cells[action.list]
      if (list?.t === 'VList') {
        const key = evalExpr(action.key, rt)
        const idx = list.items.findIndex((it) => equalVal(it, key))
        if (idx >= 0) rt.cells[action.list] = { t: 'VList', of: list.of, items: list.items.filter((_, i) => i !== idx) }
      }
      break
    }
    case 'APatch': {
      // Write a value at a (root, steps...) path. Only the root cell is
      // addressable in v0; nested steps land on fields of a record.
      setAtPath(rt, action.path.root, action.path.steps, action.to)
      break
    }
    case 'AMove': {
      // Move the item named by `key` to just before `before` in the `to` list.
      const list = rt.cells[action.to]
      if (list?.t === 'VList') {
        const fromIdx = list.items.findIndex((it) => valKey(it) === action.key)
        const beforeIdx = action.before ? list.items.findIndex((it) => valKey(it) === action.before) : list.items.length
        if (fromIdx >= 0 && beforeIdx >= 0) {
          const item = list.items[fromIdx]!
          const next = list.items.filter((_, i) => i !== fromIdx)
          const insertAt = beforeIdx > fromIdx ? beforeIdx - 1 : beforeIdx
          next.splice(insertAt >= 0 ? insertAt : 0, 0, item)
          rt.cells[action.to] = { t: 'VList', of: list.of, items: next }
        }
      }
      break
    }
  }
}

/** Read a nested value at a (root, steps...) path. */
function getAtPath(rt: Rt, root: string, steps: readonly Step[]): Val | undefined {
  let v = rt.cells[root]
  for (const step of steps) {
    if (!v) return undefined
    switch (step.t) {
      case 'PField':
        v = v.t === 'VRec' ? v.fields[step.name] : undefined
        break
      case 'PRow': {
        if (v.t !== 'VList') return undefined
        const idx = v.items.findIndex((it) => valKey(it) === step.key)
        v = idx >= 0 ? v.items[idx] : undefined
        break
      }
      case 'PKey': {
        if (v.t !== 'VList') return undefined
        const idx = v.items.findIndex((it) => valKey(it) === step.k)
        v = idx >= 0 ? v.items[idx] : undefined
        break
      }
    }
  }
  return v
}

/** Write a value at a (root, steps...) path, mutating the addressed cell. */
function setAtPath(rt: Rt, root: string, steps: readonly Step[], to: Val): void {
  if (steps.length === 0) {
    rt.cells[root] = to
    return
  }
  // v0: only single-step field patches on a record root are fully supported.
  const v = rt.cells[root]
  const step = steps[0]
  if (v && v.t === 'VRec' && steps.length === 1 && step?.t === 'PField') {
    rt.cells[root] = { t: 'VRec', fields: { ...v.fields, [step.name]: to } }
  }
}

/** A stable string key for a value — used to match rows across ADrop/AMove. */
function valKey(v: Val): string {
  switch (v.t) {
    case 'VInt':
    case 'VFloat':
    case 'VBool':
      return String(v.t === 'VBool' ? v.b : (v as { i?: number; f?: number }).i ?? (v as { f: number }).f)
    case 'VStr':
      return v.s
    default:
      return ''
  }
}

/** Structural equality for finding a keyed item in a list. */
function equalVal(a: Val, b: Val): boolean {
  if (a.t !== b.t) return false
  switch (a.t) {
    case 'VInt':
      return a.i === (b as { i: number }).i
    case 'VFloat':
      return a.f === (b as { f: number }).f
    case 'VStr':
      return a.s === (b as { s: string }).s
    case 'VBool':
      return a.b === (b as { b: boolean }).b
    case 'VList':
      return a.items.length === (b as { items: Val[] }).items.length && a.items.every((it, i) => equalVal(it, (b as { items: Val[] }).items[i]!))
    case 'VRec':
      return JSON.stringify(a.fields) === JSON.stringify((b as { fields: Record<string, Val> }).fields)
  }
}

/**
 * Replay a prefix of the event log. Used for undo (rewind to a point) and
 * branch (edit from a rewound head).
 */
export function replay(events: ValoricEvent[], app: App, upTo: number): FoldState {
  return fold(events.filter((e) => e.i <= upTo), app)
}
