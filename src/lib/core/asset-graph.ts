// Asset Graph types — the B2B data core.
// Organization → Project → Graph → Output.
// Per references/patterns/asset-graph.md and spec 04.

// ---------------------------------------------------------------------------
// Identity
// ---------------------------------------------------------------------------

export type OrgId = string
export type ProjectId = string
export type GraphId = string
export type OutputId = string
export type MemberId = string
export type LibraryId = string
export type AuditId = string

// ---------------------------------------------------------------------------
// Organization — the tenant
// ---------------------------------------------------------------------------

export type SeatRole = 'owner' | 'admin' | 'editor' | 'viewer'

export interface Member {
  readonly id: MemberId
  readonly orgId: OrgId
  readonly email: string
  readonly role: SeatRole
  readonly joinedAt: number
}

export interface DomainConfig {
  readonly domain: string
  readonly verified: boolean
  readonly ssl: boolean
}

export interface Organization {
  readonly id: OrgId
  readonly name: string
  readonly createdAt: number
  readonly plan: 'free' | 'pro' | 'business' | 'managed'
  readonly seats: number
  readonly members: Member[]
  readonly libraries: Library[]
  readonly domain?: DomainConfig
}

// ---------------------------------------------------------------------------
// Project — a container for graphs and outputs
// ---------------------------------------------------------------------------

export interface Project {
  readonly id: ProjectId
  readonly orgId: OrgId
  readonly name: string
  readonly description: string
  readonly createdAt: number
  readonly archived: boolean
  readonly graphs: GraphRef[]
  readonly outputs: Output[]
}

// ---------------------------------------------------------------------------
// Graph — a reference to an IR document within a project
// ---------------------------------------------------------------------------

export interface GraphRef {
  readonly id: GraphId
  readonly name: string
  readonly createdAt: number
  readonly updatedAt: number
  readonly version: number
}

// ---------------------------------------------------------------------------
// Output — an emitted asset derived from a graph
// ---------------------------------------------------------------------------

export type OutputStatus = 'draft' | 'review' | 'approved' | 'shipped'

export interface Feedback {
  readonly id: string
  readonly author: MemberId
  readonly body: string
  readonly createdAt: number
}

export interface Output {
  readonly id: OutputId
  readonly projectId: ProjectId
  readonly graphId: GraphId
  readonly graphVersion: number
  readonly format: 'html' | 'svg' | 'png' | 'pdf'
  readonly url: string
  readonly status: OutputStatus
  readonly createdAt: number
  readonly feedback: Feedback[]
}

// ---------------------------------------------------------------------------
// Library — cross-project asset collection (are.na many-to-many)
// ---------------------------------------------------------------------------

export interface LibraryEntry {
  readonly outputId: OutputId
  readonly tags: string[]
  readonly addedBy: MemberId
  readonly addedAt: number
}

export interface Library {
  readonly id: LibraryId
  readonly name: string
  readonly entries: LibraryEntry[]
}

// ---------------------------------------------------------------------------
// Audit log
// ---------------------------------------------------------------------------

export type AuditAction =
  | 'org.created'
  | 'org.updated'
  | 'org.member.invited'
  | 'org.member.removed'
  | 'org.member.role_changed'
  | 'project.created'
  | 'project.archived'
  | 'project.restored'
  | 'graph.created'
  | 'graph.updated'
  | 'output.generated'
  | 'output.status_changed'
  | 'output.feedback_added'
  | 'library.created'
  | 'library.entry_added'

export interface AuditEntry {
  readonly id: AuditId
  readonly orgId: OrgId
  readonly actor: MemberId
  readonly action: AuditAction
  readonly target: string
  readonly timestamp: number
}

// ---------------------------------------------------------------------------
// Root state
// ---------------------------------------------------------------------------

export interface AssetGraph {
  readonly organizations: Organization[]
  readonly projects: Project[]
  readonly auditLog: AuditEntry[]
}
