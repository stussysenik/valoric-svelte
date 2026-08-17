import { describe, it, expect } from 'vitest'
import { ROLE_LEVELS, canRole } from '../src/lib/org.js'

describe('org roles', () => {
  it('has four roles', () => {
    expect(Object.keys(ROLE_LEVELS).length).toBe(4)
  })

  it('owner is highest level', () => {
    expect(ROLE_LEVELS.owner).toBeGreaterThan(ROLE_LEVELS.admin)
    expect(ROLE_LEVELS.admin).toBeGreaterThan(ROLE_LEVELS.editor)
    expect(ROLE_LEVELS.editor).toBeGreaterThan(ROLE_LEVELS.viewer)
  })

  it('canRole checks hierarchy correctly', () => {
    expect(canRole('owner', 'admin')).toBe(true)
    expect(canRole('admin', 'owner')).toBe(false)
    expect(canRole('editor', 'editor')).toBe(true)
    expect(canRole('viewer', 'editor')).toBe(false)
    expect(canRole('admin', 'viewer')).toBe(true)
  })
})
