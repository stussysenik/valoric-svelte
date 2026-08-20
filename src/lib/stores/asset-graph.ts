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
} from '../core/asset-graph.js'
import { transitionOutputStatus } from '../core/asset-graph.js'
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
        createdAt: Date.now(),
        plan: 'free',
        seats: 1,
        members: [member],
        libraries: [],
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

    updateOrg(orgId: OrgId, changes: Partial<Pick<Organization, 'name' | 'plan' | 'seats' | 'domain'>>) {
      update((g) => ({
        ...g,
        organizations: g.organizations.map((o) =>
          o.id === orgId ? { ...o, ...changes } : o,
        ),
      }))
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

    removeMember(orgId: OrgId, memberId: MemberId, actor: MemberId) {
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
  }
}

export const assetGraph = createAssetGraphStore()

// --- Derived views ---

export const organizations: Readable<Organization[]> = derived([assetGraph], ([$g]) => $g.organizations)

export const currentOrg: Readable<Organization | null> = derived([assetGraph], ([$g]) =>
  $g ? ($g.organizations.length > 0 ? $g.organizations[0]! : null) : null,
)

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
