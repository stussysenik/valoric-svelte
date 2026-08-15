// The generation seam — one interface, many providers + paradigms.
//
// Faithful port of valoric-flutter/lib/src/ai/generator.dart. The kernel
// (parseApp → fold → emit) does every bit of rendering; this layer is purely the
// prompt → IR-JSON bridge. Keeping it a single seam means the builder never knows
// or cares which provider produced a document.

/**
 * A prompt to generate from. [text] is the user's natural-language request;
 * [prior] is the IR JSON of the previous generation (empty on first pass) — a
 * provider may use it to iterate on an existing document (brownfield).
 */
export interface Prompt {
  readonly text: string
  readonly prior: string
}

/**
 * The result of a generation attempt. [json] is the raw IR document text;
 * [attempts] is how many provider turns it took (1 = first try, >1 = self-
 * corrections); [fromCache] marks a deterministic mock hit so the UI can skip
 * the "generating" animation.
 */
export interface Generated {
  readonly json: string
  readonly attempts: number
  readonly fromCache: boolean
}

/**
 * A generation that failed validation. [why] is the refusal to surface;
 * [attempts] how many self-correction rounds were exhausted. Carried as a typed
 * error so callers handle it explicitly instead of string-matching.
 */
export class GenerationError extends Error {
  readonly attempts: number
  constructor(
    message: string,
    options: { attempts?: number } = {},
  ) {
    super(message)
    this.name = 'GenerationError'
    this.attempts = options.attempts ?? 0
  }
}

/**
 * Lifecycle states the builder UI renders differently for. Discriminated so
 * exhaustiveness is checkable — adding a state breaks every switch until handled.
 */
export type GenerationStatus =
  | { t: 'idle' }
  | { t: 'generating' }
  | { t: 'ready' }
  | { t: 'refused'; why: string }
  | { t: 'error'; why: string }

/**
 * The seam. Implementations must be stateless and re-entrant — the builder may
 * call [generate] many times across a session.
 */
export interface Generator {
  /** Provider identifier (e.g. 'mock', 'cerebras'). Used by the UI to show which backend is active. */
  readonly id: string
  /**
   * Turn [prompt] into a Valoric IR JSON document. Returns [Generated] on
   * success, throws [GenerationError] when the provider exhausts its self-
   * correction budget without producing a document that passes both parser gates.
   */
  generate(prompt: Prompt): Promise<Generated>
}
