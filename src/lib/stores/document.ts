// Document store — the current App (IR).
// This is the single source of truth for the document structure.
// Local-first: persists to localStorage so documents survive reload.

import { writable, derived, type Readable } from 'svelte/store'
import type { App } from '$core/ir.js'
import { counterTemplate } from '$templates/counter.js'
import { serializeApp } from '$core/serialize.js'
import { parseApp } from '$core/parse.js'
import { get } from 'svelte/store'

const STORAGE_KEY = 'valoric-document'

function loadFromStorage(): App | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const result = parseApp(raw)
    return result.ok ? result.value : null
  } catch {
    return null
  }
}

function saveToStorage(app: App): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, serializeApp(app))
  } catch {
    // storage full or unavailable — silent fail
  }
}

function createDocumentStore() {
  const initial = loadFromStorage() ?? counterTemplate()
  const { subscribe, set, update } = writable<App>(initial)

  // Persist on every change
  if (typeof localStorage !== 'undefined') {
    subscribe((app) => saveToStorage(app))
  }

  return {
    subscribe,
    set,
    update,
    get: () => get<App>({ subscribe }),
    load: (app: App) => set(app),
    reset: () => set(counterTemplate()),
  }
}

export const document = createDocumentStore()
