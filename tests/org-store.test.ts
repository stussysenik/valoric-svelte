// Org Store tests — B2B tenant CRUD.

import { describe, it, expect, beforeEach } from 'vitest'
import { orgStore, orgMembers, ROLE_LEVELS, canRole } from '../src/lib/stores/org-store.js'
import { get } from 'svelte/store'

describe('org store', () => {
  beforeEach(() => {
    orgStore.reset()
  })

  it('starts with a default org', () => {
    const org = get(orgStore)
    expect(org.name).toBe('My Workspace')
    expect(org.plan).toBe('free')
    expect(org.members).toHaveLength(1)
    expect(org.members[0].role).toBe('owner')
  })

  it('creates a new org', () => {
    const org = orgStore.create('Acme Corp', 'founder@acme.com')
    expect(org.name).toBe('Acme Corp')
    expect(org.slug).toBe('acme-corp')
    expect(org.members).toHaveLength(1)
    expect(org.members[0].email).toBe('founder@acme.com')
    expect(org.members[0].role).toBe('owner')
  })

  it('updates org settings', () => {
    orgStore.updateSettings({ name: 'Renamed', plan: 'business' })
    const org = get(orgStore)
    expect(org.name).toBe('Renamed')
    expect(org.plan).toBe('business')
  })

  it('invites members', () => {
    const added = orgStore.inviteMember('dev@acme.com', 'editor')
    expect(added).toBe(true)
    const org = get(orgStore)
    expect(org.members).toHaveLength(2)
    expect(org.members[1].email).toBe('dev@acme.com')
    expect(org.members[1].role).toBe('editor')
  })

  it('prevents duplicate invites', () => {
    orgStore.inviteMember('dev@acme.com', 'editor')
    const added = orgStore.inviteMember('dev@acme.com', 'editor')
    expect(added).toBe(false)
    expect(get(orgStore).members).toHaveLength(2)
  })

  it('removes members', () => {
    orgStore.inviteMember('dev@acme.com', 'editor')
    const org = get(orgStore)
    const devId = org.members[1].id
    orgStore.removeMember(devId)
    expect(get(orgStore).members).toHaveLength(1)
  })

  it('changes member role', () => {
    orgStore.inviteMember('dev@acme.com', 'editor')
    const devId = get(orgStore).members[1].id
    orgStore.setRole(devId, 'admin')
    expect(get(orgStore).members[1].role).toBe('admin')
  })

  it('provides orgMembers derived store', () => {
    expect(get(orgMembers)).toHaveLength(1)
    orgStore.inviteMember('dev@acme.com')
    expect(get(orgMembers)).toHaveLength(2)
  })

  it('finds members by id', () => {
    const owner = get(orgStore).members[0]
    const found = orgStore.getMember(owner.id)
    expect(found?.email).toBe(owner.email)
    expect(orgStore.getMember('nonexistent')).toBeNull()
  })
})

describe('role hierarchy', () => {
  it('owner can do everything', () => {
    expect(canRole('owner', 'viewer')).toBe(true)
    expect(canRole('owner', 'editor')).toBe(true)
    expect(canRole('owner', 'admin')).toBe(true)
    expect(canRole('owner', 'owner')).toBe(true)
  })

  it('viewer can only view', () => {
    expect(canRole('viewer', 'viewer')).toBe(true)
    expect(canRole('viewer', 'editor')).toBe(false)
    expect(canRole('viewer', 'admin')).toBe(false)
  })

  it('editor can edit and view', () => {
    expect(canRole('editor', 'viewer')).toBe(true)
    expect(canRole('editor', 'editor')).toBe(true)
    expect(canRole('editor', 'admin')).toBe(false)
  })
})
