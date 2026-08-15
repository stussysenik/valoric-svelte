// The generation seam — public surface.
//
// Everything the builder needs to turn a prompt into an IR document, through one
// seam. Concrete providers are never imported by callers; they come from the
// factory. This is the software factory: swap the generator without touching the
// builder.

export { createGenerator, createDefaultGenerator } from './factory.js'
export type { ProviderId, FactoryOptions } from './factory.js'
export { MockGenerator } from './mock-generator.js'
export { CerebrasGenerator } from './cerebras-generator.js'
export type { CerebrasOptions } from './cerebras-generator.js'
export { PARADIGMS, paradigmById } from './system-prompts.js'
export type { Paradigm } from './system-prompts.js'
export type { Prompt, Generated, Generator, GenerationStatus } from './types.js'
export { GenerationError } from './types.js'
