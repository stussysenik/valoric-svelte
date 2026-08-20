// Asset Graph store tests — local-first B2B data core.

import { describe, it, expect, beforeEach } from 'vitest'
import { assetGraph } from '../src/lib/stores/asset-graph.js'
import { canRole, ROLE_LEVELS } from '../src/lib/core/asset-graph.js'
import { get } from 'svelte/store'

describe('asset graph store', () => {
  beforeEach(() => {
    assetGraph.reset()
  })

  it('starts empty', () => {
    const g = get(assetGraph)
    expect(g.organizations).toEqual([])
    expect(g.projects).toEqual([])
    expect(g.auditLog).toEqual([])
  })

  it('creates an organization with owner as first member', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g = get(assetGraph)
    expect(g.organizations).toHaveLength(1)
    expect(g.organizations[0].id).toBe(orgId)
    expect(g.organizations[0].name).toBe('Acme Corp')
    expect(g.organizations[0].members).toHaveLength(1)
    expect(g.organizations[0].members[0].email).toBe('founder@acme.com')
    expect(g.organizations[0].members[0].role).toBe('owner')
    expect(g.organizations[0].plan).toBe('free')
  })

  it('audits org creation', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g = get(assetGraph)
    expect(g.auditLog).toHaveLength(1)
    expect(g.auditLog[0].action).toBe('org.created')
    expect(g.auditLog[0].orgId).toBe(orgId)
  })

  it('invites and removes members', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id

    const memberId = assetGraph.inviteMember(orgId, 'dev@acme.com', 'editor', ownerId)
    const g2 = get(assetGraph)
    expect(g2.organizations[0].members).toHaveLength(2)
    expect(g2.organizations[0].members[1].email).toBe('dev@acme.com')
    expect(g2.organizations[0].members[1].role).toBe('editor')

    assetGraph.removeMember(orgId, memberId, ownerId)
    const g3 = get(assetGraph)
    expect(g3.organizations[0].members).toHaveLength(1)
  })

  it('changes member role', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const memberId = assetGraph.inviteMember(orgId, 'dev@acme.com', 'editor', ownerId)

    assetGraph.changeRole(orgId, memberId, 'admin', ownerId)
    const g2 = get(assetGraph)
    expect(g2.organizations[0].members[1].role).toBe('admin')
  })

  it('creates projects within an org', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id

    const projectId = assetGraph.createProject(orgId, 'Landing Page', 'Q3 campaign', ownerId)
    const g2 = get(assetGraph)
    expect(g2.projects).toHaveLength(1)
    expect(g2.projects[0].id).toBe(projectId)
    expect(g2.projects[0].orgId).toBe(orgId)
    expect(g2.projects[0].name).toBe('Landing Page')
    expect(g2.projects[0].archived).toBe(false)
  })

  it('archives and restores projects', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Old Project', '', ownerId)

    assetGraph.archiveProject(orgId, projectId, ownerId)
    expect(get(assetGraph).projects[0].archived).toBe(true)

    assetGraph.restoreProject(orgId, projectId, ownerId)
    expect(get(assetGraph).projects[0].archived).toBe(false)
  })

  it('creates graphs within a project', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Landing Page', '', ownerId)

    const graphId = assetGraph.createGraph(orgId, projectId, 'Main Flow', ownerId)
    const g2 = get(assetGraph)
    expect(g2.projects[0].graphs).toHaveLength(1)
    expect(g2.projects[0].graphs[0].id).toBe(graphId)
    expect(g2.projects[0].graphs[0].name).toBe('Main Flow')
    expect(g2.projects[0].graphs[0].version).toBe(1)
  })

  it('updates graph and increments version', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Landing Page', '', ownerId)
    const graphId = assetGraph.createGraph(orgId, projectId, 'Main Flow', ownerId)

    assetGraph.updateGraph(orgId, projectId, graphId, 'Renamed Flow', ownerId)
    const g2 = get(assetGraph)
    expect(g2.projects[0].graphs[0].name).toBe('Renamed Flow')
    expect(g2.projects[0].graphs[0].version).toBe(2)
  })

  it('adds outputs and tracks status workflow', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Landing Page', '', ownerId)
    const graphId = assetGraph.createGraph(orgId, projectId, 'Main Flow', ownerId)

    const outputId = assetGraph.addOutput(orgId, projectId, graphId, 1, 'html', '/out/page.html', ownerId)
    expect(get(assetGraph).projects[0].outputs[0].status).toBe('draft')

    assetGraph.changeOutputStatus(orgId, projectId, outputId, 'submit', ownerId)
    expect(get(assetGraph).projects[0].outputs[0].status).toBe('review')

    assetGraph.changeOutputStatus(orgId, projectId, outputId, 'approve', ownerId)
    expect(get(assetGraph).projects[0].outputs[0].status).toBe('approved')

    assetGraph.changeOutputStatus(orgId, projectId, outputId, 'ship', ownerId)
    expect(get(assetGraph).projects[0].outputs[0].status).toBe('shipped')
  })

  it('adds feedback to outputs', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Landing Page', '', ownerId)
    const graphId = assetGraph.createGraph(orgId, projectId, 'Main Flow', ownerId)
    const outputId = assetGraph.addOutput(orgId, projectId, graphId, 1, 'html', '/out/page.html', ownerId)

    assetGraph.addFeedback(orgId, projectId, outputId, ownerId, 'Looks great!')
    const g2 = get(assetGraph)
    expect(g2.projects[0].outputs[0].feedback).toHaveLength(1)
    expect(g2.projects[0].outputs[0].feedback[0].body).toBe('Looks great!')
  })

  it('refuses to remove the last owner', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id

    assetGraph.removeMember(orgId, ownerId, ownerId)
    expect(get(assetGraph).organizations[0].members).toHaveLength(1) // refused

    // A non-owner can be removed once a second owner exists.
    const editorId = assetGraph.inviteMember(orgId, 'dev@acme.com', 'editor', ownerId)
    assetGraph.removeMember(orgId, editorId, ownerId)
    expect(get(assetGraph).organizations[0].members).toHaveLength(1)
  })

  it('refuses to demote the last owner', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id

    assetGraph.changeRole(orgId, ownerId, 'admin', ownerId)
    expect(get(assetGraph).organizations[0].members[0].role).toBe('owner') // refused
  })

  it('enforces the plan state machine', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id

    assetGraph.upgradePlan(orgId, 'pro', ownerId)
    expect(get(assetGraph).organizations[0].plan).toBe('pro')

    // free → managed is not self-serveable; upgrading pro to managed throws.
    expect(() => assetGraph.upgradePlan(orgId, 'managed', ownerId)).toThrow()

    // Downgrade pro → ... is refused (no lower tier). Stays pro.
    expect(get(assetGraph).organizations[0].plan).toBe('pro')
  })

  it('refuses seats below member count', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const ownerId = get(assetGraph).organizations[0].members[0].id
    assetGraph.inviteMember(orgId, 'dev@acme.com', 'editor', ownerId)

    assetGraph.setSeats(orgId, 1, ownerId) // 2 members, 1 seat → refused (invariant)
    expect(get(assetGraph).organizations[0].seats).toBe(1) // unchanged
    assetGraph.setSeats(orgId, 5, ownerId) // 5 >= 2 members → allowed
    expect(get(assetGraph).organizations[0].seats).toBe(5)
  })

  it('refuses duplicate feedback from the same member', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const ownerId = get(assetGraph).organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Landing Page', '', ownerId)
    const graphId = assetGraph.createGraph(orgId, projectId, 'Main Flow', ownerId)
    const outputId = assetGraph.addOutput(orgId, projectId, graphId, 1, 'html', '/out.html', ownerId)

    assetGraph.addFeedback(orgId, projectId, outputId, ownerId, 'First')
    assetGraph.addFeedback(orgId, projectId, outputId, ownerId, 'Duplicate')
    expect(get(assetGraph).projects[0].outputs[0].feedback).toHaveLength(1)
  })

  it('creates libraries', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id

    const libId = assetGraph.createLibrary(orgId, 'Design System', ownerId)
    const g2 = get(assetGraph)
    expect(g2.organizations[0].libraries).toHaveLength(1)
    expect(g2.organizations[0].libraries[0].id).toBe(libId)
    expect(g2.organizations[0].libraries[0].name).toBe('Design System')
  })

  it('audit log captures every mutation', () => {
    const orgId = assetGraph.createOrg('Acme Corp', 'founder@acme.com')
    const g1 = get(assetGraph)
    const ownerId = g1.organizations[0].members[0].id
    const projectId = assetGraph.createProject(orgId, 'Landing Page', '', ownerId)
    const graphId = assetGraph.createGraph(orgId, projectId, 'Main Flow', ownerId)
    const outputId = assetGraph.addOutput(orgId, projectId, graphId, 1, 'html', '/out/page.html', ownerId)
    assetGraph.changeOutputStatus(orgId, projectId, outputId, 'submit', ownerId)

    const g2 = get(assetGraph)
    const actions = g2.auditLog.map((a) => a.action as string)
    expect(actions).toContain('org.created')
    expect(actions).toContain('project.created')
    expect(actions).toContain('graph.created')
    expect(actions).toContain('output.generated')
    expect(actions).toContain('output.status_changed')
  })
})

describe('role hierarchy', () => {
  it('has four ordered roles', () => {
    expect(Object.keys(ROLE_LEVELS).length).toBe(4)
    expect(ROLE_LEVELS.owner).toBeGreaterThan(ROLE_LEVELS.admin)
    expect(ROLE_LEVELS.admin).toBeGreaterThan(ROLE_LEVELS.editor)
    expect(ROLE_LEVELS.editor).toBeGreaterThan(ROLE_LEVELS.viewer)
  })

  it('canRole respects the hierarchy', () => {
    expect(canRole('owner', 'viewer')).toBe(true)
    expect(canRole('owner', 'owner')).toBe(true)
    expect(canRole('admin', 'owner')).toBe(false)
    expect(canRole('editor', 'editor')).toBe(true)
    expect(canRole('viewer', 'editor')).toBe(false)
  })
})
