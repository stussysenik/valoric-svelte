// Events — the append-only event log. State = fold(events).
// Faithful port of kernel/events/Event.hx.

export type Writer = 'human' | 'golem' | 'import'
export type EventKind = 'key' | 'pointer' | 'struct' | 'mark' | 'accept' | 'reject'

export interface ValoricEvent {
  readonly i: number      // sequence number
  readonly t: number      // timestamp
  readonly w: Writer      // who wrote it
  readonly k: EventKind   // what kind
  readonly p: unknown     // payload (event-specific)
}

export function createEvent(i: number, w: Writer, k: EventKind, p: unknown): ValoricEvent {
  return { i, t: Date.now(), w, k, p }
}

export function eventToJson(e: ValoricEvent): unknown {
  return { i: e.i, t: e.t, w: e.w, k: e.k, p: e.p }
}

export function jsonToEvent(j: unknown): ValoricEvent {
  const o = j as Record<string, unknown>
  return {
    i: o.i as number,
    t: o.t as number,
    w: o.w as Writer,
    k: o.k as EventKind,
    p: o.p,
  }
}
