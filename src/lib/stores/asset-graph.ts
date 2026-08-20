// Asset Graph store — local-first persistence for the B2B data core.
// Organizations, projects, outputs, members, audit log.
// Persists to localStorage; offline by default.

import { writable, derived, get, type Readable } from 'svelte/store'
import type {
  AssetGraph,
  OrgId,
  Organization,
  ProjectId,
  Project,
  GraphId,
  GraphRef,
  OutputId,
  Output,
  OutputStatus,
  OutputAction,
  MemberId,
  Member,
  SeatRole,
  AuditEntry,
  AuditAction,
  LibraryId,
  Library,
  Feedback,
  Plan,
} from '../core/asset-graph.js'
import { transitionOutputStatus, canUpgrade, resolvePlanChange } from '../core/asset-graph.js'
import {
  OrgId as OrgIdCtor,
  ProjectId as ProjectIdCtor,
  GraphId as GraphIdCtor,
  OutputId as OutputIdCtor,
  MemberId as MemberIdCtor,
  AuditId as AuditIdCtor,
  LibraryId as LibraryIdCtor,
  FeedbackId as FeedbackIdCtor,
} from '../core/ids.js'

// Re-export types for consumers
export type {
  AssetGraph,
  OrgId,
  Organization,
  ProjectId,
  Project,
  GraphId,
  GraphRef,
  OutputId,
  Output,
  OutputStatus,
  OutputAction,
  MemberId,
  Member,
  SeatRole,
  AuditEntry,
  AuditAction,
  LibraryId,
  Library,
  Feedback,
} from '../core/asset-graph.js'

const STORAGE_KEY = 'valoric-asset-graph'

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function loadFromStorage(): AssetGraph | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AssetGraph
  } catch {
    return null
  }
}

function saveToStorage(graph: AssetGraph): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(graph))
  } catch {
    // storage full or unavailable — silent fail
  }
}

function createAssetGraphStore() {
  const initial: AssetGraph = loadFromStorage() ?? { organizations: [], projects: [], auditLog: [] }
  const { subscribe, set, update } = writable<AssetGraph>(initial)

  if (typeof localStorage !== 'undefined') {
    subscribe((g) => saveToStorage(g))
  }

  function audit(orgId: OrgId, actor: MemberId, action: AuditAction, target: string) {
    update((g) => ({
      ...g,
      auditLog: [
        ...g.auditLog,
        { id: AuditIdCtor(uid('aud')), orgId, actor, action, target, timestamp: Date.now() },
      ],
    }))
  }

  /** Seed a default organization if none exists, so the UI always has a tenant
   *  to render against (mirrors the legacy org-store's always-present default). */
  function ensureOrg(): Organization {
    const existing = get(assetGraph).organizations[0]
    if (existing) return existing
    const orgId = OrgIdCtor(uid('org'))
    const ownerId = MemberIdCtor(uid('mem'))
    const org: Organization = {
      id: orgId,
      name: 'My Workspace',
      slug: 'my-workspace',
      createdAt: Date.now(),
      plan: 'free',
      seats: 1,
      members: [{ id: ownerId, orgId, email: 'you@company.com', role: 'owner', joinedAt: Date.now() }],
      libraries: [],
      inviteCode: uid('inv').slice(0, 8),
    }
    update((g) => ({ ...g, organizations: [...g.organizations, org] }))
    return org
  }

  /** Archive guard: operations on archived projects are refused. Returns true
   *  if the project is archived (and thus the operation must not proceed). */
  function assertArchived(projectId: ProjectId): Project | undefined {
    return get(assetGraph).projects.find((p) => p.id === projectId && p.archived)
  }

  return {
    subscribe,

    // --- Organization ---

    createOrg(name: string, ownerEmail: string): OrgId {
      const orgId = OrgIdCtor(uid('org'))
      const ownerId = MemberIdCtor(uid('mem'))
      const member: Member = {
        id: ownerId,
        orgId,
        email: ownerEmail,
        role: 'owner',
        joinedAt: Date.now(),
      }
      const org: Organization = {
        id: orgId,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        createdAt: Date.now(),
        plan: 'free',
        seats: 1,
        members: [member],
        libraries: [],
        inviteCode: uid('inv').slice(0, 8),
      }
      update((g) => ({
        ...g,
        organizations: [...g.organizations, org],
        auditLog: [
          ...g.auditLog,
          { id: AuditIdCtor(uid('aud')), orgId, actor: ownerId, action: 'org.created', target: orgId, timestamp: Date.now() },
        ],
      }))
      return orgId
    },

    updateOrg(orgId: OrgId, changes: Partial<Pick<Organization, 'name' | 'slug' | 'domain'>>) {
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === orgId ? { ...o, ...changes } : o,
        ),
      }))
    },

    /** Update settings of the current org by id. */
    updateSettings(changes: Partial<Pick<Organization, 'name' | 'slug'>>) {
      const orgId = get(assetGraph).organizations[0]?.id
      if (orgId) this.updateOrg(orgId, changes)
    },

    /** Upgrade/downgrade a plan through the plan state machine. Throws on an
     *  illegal jump (e.g. free → managed, which requires sales). */
    upgradePlan(orgId: OrgId, to: Plan, actor: MemberId) {
      let resolved: Plan | null = null
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) => {
          if (o.id !== orgId) return o
          resolved = resolvePlanChange(o.plan, to)
          return { ...o, plan: resolved }
        }),
      }))
      if (resolved) audit(orgId, actor, 'org.updated', `${orgId}:plan:${resolved}`)
    },

    /** Set purchased seats. Refused if below current member count. */
    setSeats(orgId: OrgId, seats: number, actor: MemberId) {
      let applied = false
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) => {
          if (o.id !== orgId) return o
          if (seats < o.members.length) return o // seat invariant: seats >= members
          applied = true
          return { ...o, seats }
        }),
      }))
      if (applied) audit(orgId, actor, 'org.updated', `${orgId}:seats:${seats}`)
    },

    // --- Members ---

    inviteMember(orgId: OrgId, email: string, role: SeatRole, actor: MemberId): MemberId {
      const memberId = MemberIdCtor(uid('mem'))
      const member: Member = { id: memberId, orgId, email, role, joinedAt: Date.now() }
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === orgId ? { ...o, members: [...o.members, member] } : o,
        ),
      }))
      audit(orgId, actor, 'org.member.invited', memberId)
      return memberId
    },

    /** Invite into the current org by email. Returns true if added, false if the
     *  email is already a member (dedup). Replaces org-store's inviteMember. */
    inviteByEmail(email: string, role: SeatRole = 'editor'): boolean {
      const org = get(assetGraph).organizations[0]
      if (!org) return false
      if (org.members.some((m) => m.email === email)) return false
      const memberId = MemberIdCtor(uid('mem'))
      const actor = org.members[0]!.id
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === org.id ? { ...o, members: [...o.members, { id: memberId, orgId: org.id, email, role, joinedAt: Date.now() }] } : o,
        ),
      }))
      audit(org.id, actor, 'org.member.invited', memberId)
      return true
    },

    setRole(memberId: MemberId, role: SeatRole) {
      const org = get(assetGraph).organizations[0]
      if (!org) return
      const actor = org.members[0]!.id
      this.changeRole(org.id, memberId, role, actor)
    },

    removeMember(orgId: OrgId, memberId: MemberId, actor: MemberId) {
      // Owner invariant: cannot remove the last owner.
      const org = get(assetGraph).organizations.find((o) => o.id === orgId)
      const target = org?.members.find((m) => m.id === memberId)
      if (target?.role === 'owner' && (org?.members.filter((m) => m.role === 'owner').length ?? 0) <= 1) {
        return // refused — would leave the org ownerless
      }
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === orgId
            ? { ...o, members: o.members.filter((m) => m.id !== memberId) }
            : o,
        ),
      }))
      audit(orgId, actor, 'org.member.removed', memberId)
    },

    changeRole(orgId: OrgId, memberId: MemberId, role: SeatRole, actor: MemberId) {
      // Owner invariant: cannot demote the last owner.
      const org = get(assetGraph).organizations.find((o) => o.id === orgId)
      const target = org?.members.find((m) => m.id === memberId)
      if (target?.role === 'owner' && role !== 'owner' && (org?.members.filter((m) => m.role === 'owner').length ?? 0) <= 1) {
        return // refused — would leave the org ownerless
      }
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === orgId
            ? {
                ...o,
                members: o.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
              }
            : o,
        ),
      }))
      audit(orgId, actor, 'org.member.role_changed', memberId)
    },

    // --- Project ---

    createProject(orgId: OrgId, name: string, description: string, actor: MemberId): ProjectId {
      const projectId = ProjectIdCtor(uid('proj'))
      const project: Project = {
        id: projectId,
        orgId,
        name,
        description,
        createdAt: Date.now(),
        archived: false,
        graphs: [],
        outputs: [],
      }
      update((g) => ({
        ...g,
        projects: [...g.projects, project],
      }))
      audit(orgId, actor, 'project.created', projectId)
      return projectId
    },

    archiveProject(orgId: OrgId, projectId: ProjectId, actor: MemberId) {
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId ? { ...p, archived: true } : p,
        ),
      }))
      audit(orgId, actor, 'project.archived', projectId)
    },

    restoreProject(orgId: OrgId, projectId: ProjectId, actor: MemberId) {
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId ? { ...p, archived: false } : p,
        ),
      }))
      audit(orgId, actor, 'project.restored', projectId)
    },

    // --- Graph ---

    createGraph(orgId: OrgId, projectId: ProjectId, name: string, actor: MemberId): GraphId {
      if (assertArchived(projectId)) return '' as GraphId
      const graphId = GraphIdCtor(uid('graph'))
      const ref: GraphRef = {
        id: graphId,
        name,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
      }
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId ? { ...p, graphs: [...p.graphs, ref] } : p,
        ),
      }))
      audit(orgId, actor, 'graph.created', graphId)
      return graphId
    },

    updateGraph(orgId: OrgId, projectId: ProjectId, graphId: GraphId, name: string, actor: MemberId) {
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                graphs: p.graphs.map((gr) =>
                  gr.id === graphId ? { ...gr, name, updatedAt: Date.now(), version: gr.version + 1 } : gr,
                ),
              }
            : p,
        ),
      }))
      audit(orgId, actor, 'graph.updated', graphId)
    },

    // --- Output ---

    addOutput(
      orgId: OrgId,
      projectId: ProjectId,
      graphId: GraphId,
      graphVersion: number,
      format: Output['format'],
      url: string,
      actor: MemberId,
    ): OutputId {
      if (assertArchived(projectId)) return '' as OutputId
      const outputId = OutputIdCtor(uid('out'))
      const output: Output = {
        id: outputId,
        projectId,
        graphId,
        graphVersion,
        format,
        url,
        status: 'draft',
        createdAt: Date.now(),
        feedback: [],
      }
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId ? { ...p, outputs: [...p.outputs, output] } : p,
        ),
      }))
      audit(orgId, actor, 'output.generated', outputId)
      return outputId
    },

    changeOutputStatus(orgId: OrgId, projectId: ProjectId, outputId: OutputId, action: OutputAction, actor: MemberId) {
      let nextStatus: OutputStatus | null = null
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                outputs: p.outputs.map((o) => {
                  if (o.id !== outputId) return o
                  nextStatus = transitionOutputStatus(o.status, action)
                  return { ...o, status: nextStatus }
                }),
              }
            : p,
        ),
      }))
      // Audit with the resolved target so the log records what actually changed.
      if (nextStatus) audit(orgId, actor, 'output.status_changed', `${outputId}:${action}:${nextStatus}`)
    },

    addFeedback(orgId: OrgId, projectId: ProjectId, outputId: OutputId, author: MemberId, body: string) {
      // Dedup invariant: one feedback per member per output.
      const output = get(assetGraph).projects.find((p) => p.id === projectId)?.outputs.find((o) => o.id === outputId)
      if (output?.feedback.some((f) => f.author === author)) return // refused — already left feedback
      const feedback: Feedback = { id: FeedbackIdCtor(uid('fb')), author, body, createdAt: Date.now() }
      update((g) => ({
        ...g,
        projects: g.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                outputs: p.outputs.map((o) =>
                  o.id === outputId ? { ...o, feedback: [...o.feedback, feedback] } : o,
                ),
              }
            : p,
        ),
      }))
      audit(orgId, author, 'output.feedback_added', outputId)
    },

    // --- Library ---

    createLibrary(orgId: OrgId, name: string, actor: MemberId): LibraryId {
      const libId = LibraryIdCtor(uid('lib'))
      const lib: Library = { id: libId, name, entries: [] }
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === orgId ? { ...o, libraries: [...o.libraries, lib] } : o,
        ),
      }))
      audit(orgId, actor, 'library.created', libId)
      return libId
    },

    // --- Audit ---

    log(orgId: OrgId, actor: MemberId, action: AuditAction, target: string) {
      audit(orgId, actor, action, target)
    },

    // --- Reset ---

    reset() {
      set({ organizations: [], projects: [], auditLog: [] })
    },

    /** Replace the whole graph (used to seed a default org on first run). */
    update(fn: (g: AssetGraph) => AssetGraph) {
      update(fn)
    },
  }
}

export const assetGraph = createAssetGraphStore()

// --- Derived views ---

export const organizations: Readable<Organization[]> = derived([assetGraph], ([$g]) => $g.organizations)

export const currentOrg: Readable<Organization | null> = derived([assetGraph], ([$g]) =>
  $g ? ($g.organizations.length > 0 ? $g.organizations[0]! : null) : null,
)

/** The current org, guaranteed non-null — seeds a default if none exists.
 *  This is what consumers subscribe to in place of the old orgStore. */
export const currentOrgGuaranteed: Readable<Organization> = derived([assetGraph], ([$g]) =>
  $g.organizations.length > 0 ? $g.organizations[0]! : ensureOrgSeed(),
)

function ensureOrgSeed(): Organization {
  // Synchronous seed for the rare derived-evaluation-before-mutation case.
  const store = get(assetGraph)
  if (store.organizations.length > 0) return store.organizations[0]!
  const orgId = OrgIdCtor(uid('org'))
  const ownerId = MemberIdCtor(uid('mem'))
  const org: Organization = {
    id: orgId, name: 'My Workspace', slug: 'my-workspace', createdAt: Date.now(), plan: 'free', seats: 1,
    members: [{ id: ownerId, orgId, email: 'you@company.com', role: 'owner', joinedAt: Date.now() }],
    libraries: [], inviteCode: uid('inv').slice(0, 8),
  }
  assetGraph.update((g) => ({ ...g, organizations: [org] }))
  return org
}

/** Members of the current org (replaces org-store's orgMembers derived). */
export const orgMembers: Readable<Member[]> = derived([currentOrgGuaranteed], ([$o]) => $o.members)

/** Is the first member (current user) an owner? */
export const isOwner: Readable<boolean> = derived([currentOrgGuaranteed], ([$o]) => $o.members[0]?.role === 'owner')

export function projectsForOrg(orgId: OrgId): Readable<Project[]> {
  return derived([assetGraph], ([$g]) => $g.projects.filter((p) => p.orgId === orgId))
}

export function outputsForProject(projectId: ProjectId): Readable<Output[]> {
  return derived([assetGraph], ([$g]) => {
    const project = $g.projects.find((p) => p.id === projectId)
    return project?.outputs ?? []
  })
}

export function auditForOrg(orgId: OrgId): Readable<AuditEntry[]> {
  return derived([assetGraph], ([$g]) => $g.auditLog.filter((a) => a.orgId === orgId))
}
