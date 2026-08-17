// Fold — state = fold(events). Pure, deterministic, replayable.
// The fold is the single source of truth. Every projection reads from it.

import { type App, type Cell, type Ty, type Val, type ActionData } from './ir.js'
import { type ValoricEvent } from './events.js'

export interface FoldState {
  readonly app: App
  cells: Record<string, Val>
  slots: Record<string, string>
  head: number
}

/**
 * Fold an event log into state. Pure: same events → same state, always.
 * Replay(shuffle(events)) == replay(events) is the convergence property.
 */
export function fold(events: ValoricEvent[], app: App): FoldState {
  const state: FoldState = {
    app,
    cells: {},
    slots: {},
    head: 0,
  }

  // Seed cells from app definition.
  for (const c of app.cells) {
    state.cells[c.id] = c.init ?? zero(c.ty)
  }

  // Apply each event in order.
  for (const e of events) {
    applyEvent(state, e)
    state.head = e.i
  }

  return state
}

function zero(ty: Ty): Val {
  switch (ty.t) {
    case 'TInt': return { t: 'VInt', i: 0 }
    case 'TFloat': return { t: 'VFloat', f: 0 }
    case 'TStr': return { t: 'VStr', s: '' }
    case 'TBool': return { t: 'VBool', b: false }
    case 'TList': return { t: 'VList', of: ty.of, items: [] }
    case 'TRec': return { t: 'VRec', fields: {} }
  }
}

function applyEvent(state: FoldState, e: ValoricEvent): void {
  switch (e.k) {
    case 'key': {
      // Key event: update a cell value.
      const p = e.p as { cell: string; val: Val }
      state.cells[p.cell] = p.val
      break
    }
    case 'pointer': {
      // Pointer event: trigger an action.
      const p = e.p as { action: unknown }
      applyAction(state, p.action as ActionData)
      break
    }
    case 'struct': {
      // Structural event: add/remove/modify nodes.
      break
    }
    case 'mark': {
      // Mark event: selection, focus, etc.
      break
    }
    case 'accept':
    case 'reject': {
      // Proposal accept/reject: journal only.
      break
    }
  }
}

function applyAction(state: FoldState, action: ActionData): void {
  switch (action.t) {
    case 'ASet': {
      state.cells[action.cell] = action.to
      break
    }
    case 'AIncr': {
      const v = state.cells[action.cell]
      if (v?.t === 'VInt') state.cells[action.cell] = { t: 'VInt', i: v.i + 1 }
      break
    }
    case 'AToggle': {
      const v = state.cells[action.path.root]
      if (v?.t === 'VBool') state.cells[action.path.root] = { t: 'VBool', b: !v.b }
      break
    }
  }
}

/**
 * Replay a slice of events. Used for undo (rewind to a point) and
 * branch (edit from a rewound head).
 */
export function replay(events: ValoricEvent[], app: App, upTo: number): FoldState {
  return fold(events.filter((e) => e.i <= upTo), app)
}
