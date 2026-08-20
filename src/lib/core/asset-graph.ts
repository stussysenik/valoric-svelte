// Asset Graph types — the B2B data core.
// Organization → Project → Graph → Output.
// Per references/patterns/asset-graph.md and spec 04.

import {
  type OrgId,
  type ProjectId,
  type GraphId,
  type OutputId,
  type MemberId,
  type LibraryId,
  type AuditId,
  type FeedbackId,
} from './ids.js'

// Re-export for backward compatibility
export type {
  OrgId,
  ProjectId,
  GraphId,
  OutputId,
  MemberId,
  LibraryId,
  AuditId,
  FeedbackId,
}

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

/**
 * The only moves the approval chain allows. A caller names an action, never a
 * target status — so "jump draft → shipped" is not expressible at the call
 * site. Illegal action/status pairings throw (a logic bug, not data).
 */
export type OutputAction = 'submit' | 'approve' | 'ship' | 'reject'

export const OUTPUT_FLOW: Record<OutputStatus, { next: OutputStatus | null; prev: OutputStatus | null }> = {
  draft: { next: 'review', prev: null },
  review: { next: 'approved', prev: 'draft' },
  approved: { next: 'shipped', prev: 'review' },
  shipped: { next: null, prev: 'approved' },
}

/** Resolve an action against the current status. Throws on an illegal move. */
export function transitionOutputStatus(current: OutputStatus, action: OutputAction): OutputStatus {
  if (action === 'reject') {
    const prev = OUTPUT_FLOW[current].prev
    if (!prev) throw new Error(`illegal output transition: cannot '${action}' from '${current}'`)
    return prev
  }
  const actionToNext: Partial<Record<OutputAction, OutputStatus>> = {
    submit: 'review',
    approve: 'approved',
    ship: 'shipped',
  }
  const target = actionToNext[action]
  if (!target || OUTPUT_FLOW[current].next !== target) {
    throw new Error(`illegal output transition: cannot '${action}' from '${current}'`)
  }
  return target
}

export interface Feedback {
  readonly id: FeedbackId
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
