// Contextual activity log — the audit trail of who did what, when.
// Every mutation in the app records here: a human-readable summary plus
// structured context (op, target, before/after). This is the B2B audit
// surface and the readable face of the event log.

import { writable, derived, get, type Readable } from 'svelte/store'

export type Actor = 'human' | 'golem' | 'import'
export type Op = 'add' | 'remove' | 'move' | 'edit' | 'status' | 'generate' | 'export' | 'init'

export interface LogEntry {
  readonly seq: number
  readonly t: number      // epoch ms
  readonly a: Actor       // who
  readonly op: Op         // what kind
  readonly target: string // node id or 'document' | 'status'
  readonly summary: string // grandma-readable: "Added a Text block"
  readonly before?: string // previous value, for edits/status
  readonly after?: string  // new value
}

let seq = 0

export const log = writable<LogEntry[]>([])

/** Append a contextual entry. Returns it so callers can chain/test. */
export function record(
  op: Op,
  target: string,
  summary: string,
  opts: { a?: Actor; before?: string; after?: string } = {},
): LogEntry {
  const entry = {
    seq: seq++,
    t: Date.now(),
    a: opts.a ?? 'human',
    op,
    target,
    summary,
    ...(opts.before !== undefined ? { before: opts.before } : {}),
    ...(opts.after !== undefined ? { after: opts.after } : {}),
  } as LogEntry
  log.update((es) => [...es, entry])
  return entry
}

export function clearLog(): void {
  log.set([])
  seq = 0
}

export const logCount: Readable<number> = derived([log], ([$l]) => $l.length)

/** Serialize for download — the portable audit trail. */
export function exportLog(): string {
  return JSON.stringify(get(log), null, 2)
}
