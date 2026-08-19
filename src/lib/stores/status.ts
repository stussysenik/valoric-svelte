// Document status store — the B2B approval workflow.
// Status chain: draft → review → approved → shipped
// This is the wedge against paper.design: we don't just design, we
// generate, approve, and host the running page.

import { writable, derived } from 'svelte/store'
import { record } from './log.js'

export type DocumentStatus = 'draft' | 'review' | 'approved' | 'shipped'

export interface StatusInfo {
  label: string
  color: string
  next: DocumentStatus | null
  prev: DocumentStatus | null
}

export const STATUS_FLOW: Record<DocumentStatus, StatusInfo> = {
  draft: { label: 'Draft', color: '#8C8C8C', next: 'review', prev: null },
  review: { label: 'In review', color: '#FFB800', next: 'approved', prev: 'draft' },
  approved: { label: 'Approved', color: '#14AE5C', next: 'shipped', prev: 'review' },
  shipped: { label: 'Shipped', color: '#5C7CFF', next: null, prev: 'approved' },
}

const STORAGE_KEY = 'valoric-status'

function loadStatus(): DocumentStatus {
  if (typeof localStorage === 'undefined') return 'draft'
  return (localStorage.getItem(STORAGE_KEY) as DocumentStatus) || 'draft'
}

function saveStatus(status: DocumentStatus): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(STORAGE_KEY, status)
}

function createStatusStore() {
  const { subscribe, set, update } = writable<DocumentStatus>(loadStatus())

  // Persist on change
  if (typeof localStorage !== 'undefined') {
    subscribe((s) => saveStatus(s))
  }

  return {
    subscribe,
    submit: () => { set('review'); record('status', 'status', 'Submitted for review', { before: 'Draft', after: 'In review' }) },
    approve: () => { set('approved'); record('status', 'status', 'Approved', { before: 'In review', after: 'Approved' }) },
    ship: () => { set('shipped'); record('status', 'status', 'Shipped', { before: 'Approved', after: 'Shipped' }) },
    reject: () => { set('draft'); record('status', 'status', 'Sent back to draft', { before: 'In review', after: 'Draft' }) },
    reset: () => set('draft'),
  }
}

export const status = createStatusStore()

/** Can we advance to the next status? */
export const canAdvance = derived([status], ([$s]) => STATUS_FLOW[$s].next !== null)

/** Can we go back to the previous status? */
export const canGoBack = derived([status], ([$s]) => STATUS_FLOW[$s].prev !== null)

/** Next status label for the action button. */
export const nextActionLabel = derived([status], ([$s]) => {
  const next = STATUS_FLOW[$s].next
  if (!next) return null
  switch (next) {
    case 'review':
      return 'Submit for review'
    case 'approved':
      return 'Approve'
    case 'shipped':
      return 'Ship'
    default:
      return null
  }
})
