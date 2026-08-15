// Canonical JSON — deterministic serialization with sorted keys.
// Two equal values always produce byte-identical strings. This is the
// foundation of the replay property: fold(shuffle(events)) == fold(events).

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue }

// Serialize with sorted keys at every object level.
export function serialize(value: JsonValue): string {
  return JSON.stringify(sortKeys(value))
}

function sortKeys(value: JsonValue): JsonValue {
  if (value === null || typeof value !== 'object') return value
  if (Array.isArray(value)) return value.map(sortKeys)
  const sorted: { [key: string]: JsonValue } = {}
  for (const key of Object.keys(value).sort()) {
    sorted[key] = sortKeys(value[key]!)
  }
  return sorted
}

// Parse a canonical document. Throws on malformed JSON — the caller wraps.
export function parse(bytes: string): JsonValue {
  return JSON.parse(bytes) as JsonValue
}

// Deep equality for canonical values.
export function equal(a: JsonValue, b: JsonValue): boolean {
  if (a === b) return true
  if (a === null || b === null) return false
  if (typeof a !== typeof b) return false
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false
    return a.every((v, i) => equal(v, b[i]!))
  }
  if (typeof a === 'object' && typeof b === 'object') {
    const ak = Object.keys(a).sort()
    const bk = Object.keys(b).sort()
    if (ak.length !== bk.length) return false
    if (!ak.every((k, i) => k === bk[i])) return false
    return ak.every((k) => equal((a as Record<string, JsonValue>)[k]!, (b as Record<string, JsonValue>)[k]!))
  }
  return false
}
