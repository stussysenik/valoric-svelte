// Selection store — the currently selected node.

import { writable } from 'svelte/store'

export const selection = writable<string | null>(null)
