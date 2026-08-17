import { describe, it, expect } from 'vitest'
import { STATUS_FLOW } from '../src/lib/stores/status.js'

describe('STATUS_FLOW', () => {
  it('has four statuses', () => {
    expect(Object.keys(STATUS_FLOW).length).toBe(4)
  })

  it('starts at draft', () => {
    expect(STATUS_FLOW.draft.prev).toBeNull()
    expect(STATUS_FLOW.draft.next).toBe('review')
  })

  it('flows draft → review → approved → shipped', () => {
    expect(STATUS_FLOW.draft.next).toBe('review')
    expect(STATUS_FLOW.review.next).toBe('approved')
    expect(STATUS_FLOW.approved.next).toBe('shipped')
    expect(STATUS_FLOW.shipped.next).toBeNull()
  })

  it('has backward links', () => {
    expect(STATUS_FLOW.review.prev).toBe('draft')
    expect(STATUS_FLOW.approved.prev).toBe('review')
    expect(STATUS_FLOW.shipped.prev).toBe('approved')
  })

  it('each status has a label and color', () => {
    for (const [key, info] of Object.entries(STATUS_FLOW)) {
      expect(info.label).toBeTruthy()
      expect(info.color).toMatch(/^#/)
    }
  })
})
