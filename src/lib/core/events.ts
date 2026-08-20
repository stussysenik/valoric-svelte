// Events — the append-only event log. State = fold(events).
// Faithful port of kernel/events/Event.hx.
//
// ValoricEvent is a closed discriminated union on `k`, built with the
// distributive object pattern: EventPayload names the payload for each kind,
// and `[K in EventKind]: {...}[EventKind]` yields a proper union. The fold
// below is therefore exhaustive (a forgotten kind is a compile error) and the
// payload is cast-free (no `e.p as ...`). The set of kinds is closed — adding
// one means extending EventPayload AND handling it in applyEvent, or tsc
// rejects the fold.

import type { ActionData, Val } from './ir.js'
import type { CellId } from './ids.js'
import { fail, ok, type Result } from './refusal.js'

export type Writer = 'human' | 'golem' | 'import'

const WRITERS: readonly Writer[] = ['human', 'golem', 'import']
const EVENT_KINDS: readonly EventKind[] = ['key', 'pointer']

/** The payload for each event kind. The single source of truth for both the
 *  ValoricEvent union and the payload a caller must pass to dispatch(). */
export type EventPayload = {
  key: { readonly cell: CellId; readonly val: Val }
  pointer: { readonly action: ActionData }
}

export type EventKind = keyof EventPayload

export type ValoricEvent = {
  [K in EventKind]: {
    readonly i: number // sequence number
    readonly t: number // timestamp
    readonly w: Writer // who wrote it
    readonly k: K
    readonly p: EventPayload[K]
  }
}[EventKind]

/** A new event request: kind + payload, without the server-assigned metadata. */
export type EventSpec = { [K in EventKind]: { readonly k: K; readonly p: EventPayload[K] } }[EventKind]

/** Construct a validated event. The single cast assembles a known-good member. */
export function createEvent(spec: EventSpec, i: number, w: Writer): ValoricEvent {
  return { i, t: Date.now(), w, k: spec.k, p: spec.p } as ValoricEvent
}

export function eventToJson(e: ValoricEvent): unknown {
  return { i: e.i, t: e.t, w: e.w, k: e.k, p: e.p }
}

/** Parse boundary: untrusted JSON → event. Every field is validated — a
 *  malformed or malicious payload is refused, never silently coerced. This is
 *  the only place external data becomes a ValoricEvent. */
export function jsonToEvent(j: unknown): Result<ValoricEvent> {
  if (typeof j !== 'object' || j === null || Array.isArray(j)) {
    return fail('G1Shape', '$', 'expected object')
  }
  const o = j as Record<string, unknown>

  if (typeof o.i !== 'number' || !Number.isInteger(o.i)) {
    return fail('G1Shape', 'i', `expected integer, got ${o.i === undefined ? 'undefined' : typeof o.i}`)
  }
  if (typeof o.t !== 'number') {
    return fail('G1Shape', 't', `expected number, got ${typeof o.t}`)
  }
  if (typeof o.w !== 'string') {
    return fail('G1Shape', 'w', `expected string, got ${typeof o.w}`)
  }
  if (!WRITERS.includes(o.w as Writer)) {
    return fail('G1Shape', 'w', `invalid writer: "${o.w}"`)
  }
  if (typeof o.k !== 'string') {
    return fail('G1Shape', 'k', `expected string, got ${typeof o.k}`)
  }
  if (!EVENT_KINDS.includes(o.k as EventKind)) {
    return fail('G1Shape', 'k', `invalid event kind: "${o.k}"`)
  }
  if (typeof o.p !== 'object' || o.p === null || Array.isArray(o.p)) {
    return fail('G1Shape', 'p', 'expected object payload')
  }

  return ok<ValoricEvent>({
    i: o.i,
    t: o.t,
    w: o.w as Writer,
    k: o.k as EventKind,
    p: o.p as EventPayload[EventKind],
  } as ValoricEvent)
}
