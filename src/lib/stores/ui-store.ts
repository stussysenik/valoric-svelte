// UI state store — toasts, modals, sidebar state.
// Ephemeral UI state that doesn't persist.

import { writable } from 'svelte/store'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

let toastSeq = 0
const toastStore = writable<Toast[]>([])

export const toasts = { subscribe: toastStore.subscribe }

export function pushToast(message: string, type: Toast['type'] = 'info') {
  const id = `toast_${++toastSeq}`
  const toast: Toast = { id, message, type }
  toastStore.update((prev) => [...prev, toast])
  setTimeout(() => {
    toastStore.update((prev) => prev.filter((t) => t.id !== id))
  }, 3000)
}

export function dismissToast(id: string) {
  toastStore.update((prev) => prev.filter((t) => t.id !== id))
}

// --- Modal ---
export interface ModalState {
  open: boolean
  type: string | null
  data?: unknown
}

const { subscribe: modalSub, set: setModal } = writable<ModalState>({ open: false, type: null })
export const modal = { subscribe: modalSub }

export function openModal(type: string, data?: unknown) {
  setModal({ open: true, type, data })
}

export function closeModal() {
  setModal({ open: false, type: null })
}
