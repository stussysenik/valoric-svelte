// Document store — the current App (IR).
// This is the single source of truth for the document structure.

import { writable, derived, type Readable } from 'svelte/store'
import type { App } from '$core/ir.js'
import { counterTemplate } from '$templates/counter.js'

function createDocumentStore() {
  const { subscribe, set, update } = writable<App>(counterTemplate())

  return {
    subscribe,
    set,
    update,
    load: (app: App) => set(app),
    reset: () => set(counterTemplate()),
  }
}

export const document = createDocumentStore()
