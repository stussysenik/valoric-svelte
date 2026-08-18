// Refusal — a named refusal at a path. Never an exception, never a silent corruption.
// Every boundary refusal carries the gate that fired, the path in the document, and
// the reason. A refusal is data, not a throw.

export type Gate = 'G1Shape' | 'G2Graph'

export interface Refusal {
  readonly gate: Gate
  readonly path: string
  readonly msg: string
}

export function refusal(gate: Gate, path: string, msg: string): Refusal {
  return { gate, path, msg }
}

export function isRefusal(x: unknown): x is Refusal {
  return typeof x === 'object' && x !== null && 'gate' in x && 'path' in x && 'msg' in x
}

// Result type: either a value or a refusal. Used instead of exceptions for
// parse/validate boundaries.
export type Result<T> = { ok: true; value: T } | { ok: false; refusal: Refusal }

export function ok<T>(value: T): Result<T> {
  return { ok: true, value }
}

export function fail<T>(gate: Gate, path: string, msg: string): Result<T> {
  return { ok: false, refusal: refusal(gate, path, msg) }
}
// test comment
