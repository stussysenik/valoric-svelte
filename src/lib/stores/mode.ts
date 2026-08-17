// Mode store — the current design mode (visual/code) and verb (design/logic/motion).

import { writable, derived } from 'svelte/store'

export type ViewMode = 'visual' | 'code' | 'graph' | '3d'
export type DesignMode = 'design' | 'logic' | 'motion'

export const viewMode = writable<ViewMode>('visual')
export const designMode = writable<DesignMode>('design')

export const isVisual = derived([viewMode], ([$m]) => $m === 'visual')
export const isCode = derived([viewMode], ([$m]) => $m === 'code')
export const is3d = derived([viewMode], ([$m]) => $m === '3d')
