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

import { type App, type Ty, type Val, type ActionData } from './ir.js'
import { type ValoricEvent } from './events.js'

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

  // Seed cells from app definition.
  for (const c of app.cells) {
    cells[c.id] = c.init ?? zero(c.ty)
  }

  // Apply each event in order.
  let head = 0
  for (const e of events) {
    applyEvent(cells, e)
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

function applyEvent(cells: Record<string, Val>, e: ValoricEvent): void {
  switch (e.k) {
    case 'key': {
      // Key event: update a cell value.
      cells[e.p.cell] = e.p.val
      break
    }
    case 'pointer': {
      // Pointer event: trigger an action.
      applyAction(cells, e.p.action)
      break
    }
  }
}

function applyAction(cells: Record<string, Val>, action: ActionData): void {
  switch (action.t) {
    case 'ASet': {
      cells[action.cell] = action.to
      break
    }
    case 'AIncr': {
      const v = cells[action.cell]
      if (v?.t === 'VInt') cells[action.cell] = { t: 'VInt', i: v.i + 1 }
      break
    }
    case 'AToggle': {
      const v = cells[action.path.root]
      if (v?.t === 'VBool') cells[action.path.root] = { t: 'VBool', b: !v.b }
      break
    }
  }
}

/**
 * Replay a prefix of the event log. Used for undo (rewind to a point) and
 * branch (edit from a rewound head).
 */
export function replay(events: ValoricEvent[], app: App, upTo: number): FoldState {
  return fold(events.filter((e) => e.i <= upTo), app)
}
