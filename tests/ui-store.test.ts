// UI Store tests — toasts and modals.

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { get } from 'svelte/store'
import { toasts, pushToast, dismissToast, modal, openModal, closeModal } from '../src/lib/stores/ui-store.js'

describe('ui store — toasts', () => {
  beforeEach(() => {
    // Clear toasts
    const current = get(toasts)
    current.forEach((t) => dismissToast(t.id))
  })

  it('starts with no toasts', () => {
    expect(get(toasts)).toEqual([])
  })

  it('pushes a toast', () => {
    pushToast('Hello world', 'info')
    const all = get(toasts)
    expect(all).toHaveLength(1)
    expect(all[0].message).toBe('Hello world')
    expect(all[0].type).toBe('info')
  })

  it('pushes success and error toasts', () => {
    pushToast('Success!', 'success')
    pushToast('Error!', 'error')
    const all = get(toasts)
    expect(all).toHaveLength(2)
    expect(all[0].type).toBe('success')
    expect(all[1].type).toBe('error')
  })

  it('dismisses a toast by id', () => {
    pushToast('Test', 'info')
    const id = get(toasts)[0].id
    dismissToast(id)
    expect(get(toasts)).toHaveLength(0)
  })

  it('auto-dismisses after duration', () => {
    vi.useFakeTimers()
    pushToast('Temp', 'info')
    expect(get(toasts)).toHaveLength(1)

    vi.advanceTimersByTime(3001)
    expect(get(toasts)).toHaveLength(0)
    vi.useRealTimers()
  })
})

describe('ui store — modals', () => {
  it('starts closed', () => {
    const m = get(modal)
    expect(m.open).toBe(false)
    expect(m.type).toBeNull()
  })

  it('opens a modal with type and data', () => {
    openModal('invite', { email: 'test@example.com' })
    const m = get(modal)
    expect(m.open).toBe(true)
    expect(m.type).toBe('invite')
    expect(m.data).toEqual({ email: 'test@example.com' })
  })

  it('closes the modal', () => {
    openModal('invite')
    closeModal()
    const m = get(modal)
    expect(m.open).toBe(false)
    expect(m.type).toBeNull()
  })
})
