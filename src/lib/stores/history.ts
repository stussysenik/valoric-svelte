// History store — the event log, fold, undo/redo.
// State = fold(events). Every mutation goes through the log.

import { writable, derived, type Readable } from 'svelte/store'
import type { ValoricEvent } from '$core/events.js'
import { createEvent } from '$core/events.js'
import { fold, type FoldState } from '$core/fold.js'
import type { App } from '$core/ir.js'
import { document } from './document.js'

function createHistoryStore() {
  const events = writable<ValoricEvent[]>([])
  const past = writable<ValoricEvent[][]>([])

  // Derived: the folded state from events + current document.
  const state: Readable<FoldState> = derived(
    [events, document],
    ([$events, $doc]) => fold($events, $doc),
  )

  let seq = 0

  return {
    subscribe: state.subscribe,
    events: { subscribe: events.subscribe },
    state,

    // Dispatch an event: append to log, update fold.
    dispatch: (kind: ValoricEvent['k'], payload: unknown) => {
      const event = createEvent(seq++, 'human', kind, payload)
      events.update((es) => [...es, event])
      return event
    },

    // Undo: pop the last event.
    undo: () => {
      events.update((es) => {
        if (es.length === 0) return es
        past.update((p) => [...p, es])
        return es.slice(0, -1)
      })
    },

    // Redo: restore the last undone event.
    redo: () => {
      past.update((p) => {
        if (p.length === 0) return p
        const last = p[p.length - 1]
        events.update((es) => [...es, ...last])
        return p.slice(0, -1)
      })
    },

    // Clear all events.
    clear: () => {
      events.set([])
      past.set([])
      seq = 0
    },

    // Can undo/redo.
    canUndo: derived([events], ([$events]) => $events.length > 0),
    canRedo: derived([past], ([$past]) => $past.length > 0),
  }
}

export const history = createHistoryStore()
