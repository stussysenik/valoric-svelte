// History store — the event log, fold, undo/redo.
// State = fold(events). Every mutation goes through the log.

import { writable, derived, get, type Readable } from 'svelte/store'
import type { EventSpec, ValoricEvent } from '$core/events.js'
import { createEvent } from '$core/events.js'
import { fold, type FoldState } from '$core/fold.js'
import type { App } from '$core/ir.js'
import { document } from './document.js'

// Internal writable stores.
const events = writable<ValoricEvent[]>([])
const past = writable<ValoricEvent[][]>([])

// Derived: the folded state from events + current document.
export const state: Readable<FoldState> = derived(
  [events, document],
  ([$events, $doc]) => fold($events, $doc),
)

// Derived: can undo/redo.
export const canUndo: Readable<boolean> = derived([events], ([$events]) => $events.length > 0)
export const canRedo: Readable<boolean> = derived([past], ([$past]) => $past.length > 0)

let seq = 0

// Dispatch an event: append to log, update fold.
// Payload is typed by kind — passing the wrong payload for a kind is a compile error.
export function dispatch(spec: EventSpec): ValoricEvent {
  const event = createEvent(spec, seq++, 'human')
  events.update((es) => [...es, event])
  return event
}

// Undo: pop the last event.
export function undo() {
  events.update((es) => {
    if (es.length === 0) return es
    past.update((p) => [...p, es.slice(-1)])
    return es.slice(0, -1)
  })
}

// Redo: restore the last undone event.
export function redo() {
  past.update((p) => {
    if (p.length === 0) return p
    const last = p[p.length - 1]!
    events.update((es) => [...es, ...last])
    return p.slice(0, -1)
  })
}

// Clear all events.
export function clear() {
  events.set([])
  past.set([])
  seq = 0
}

/** Read-only view of the current fold state (auto-subscribable). */
export const history: Readable<FoldState> = state

// Export for direct access if needed.
export { events, past }
