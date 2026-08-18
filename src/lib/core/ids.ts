// Branded ID types — compile-time identity separation.
//
// Every ID in the system is `string & { __brand: 'XId' }`. The brand is a
// zero-cost compile-time tag: at runtime it's still a string, but the
// compiler cannot confuse a ProjectId with a GraphId. One transposed
// argument and you delete a project when you meant to delete a graph —
// branded types make that impossible.
//
// Constructor functions validate format at the boundary. After construction,
// the ID is trusted (parse, don't validate).

// ---------------------------------------------------------------------------
// Brand helper
// ---------------------------------------------------------------------------

/** A string branded with a zero-cost compile-time tag. */
export type Brand<B> = string & { __brand: B }

// ---------------------------------------------------------------------------
// ID brands
// ---------------------------------------------------------------------------

export type NodeIdBrand = 'NodeId'
export type CellIdBrand = 'CellId'
export type OrgIdBrand = 'OrgId'
export type ProjectIdBrand = 'ProjectId'
export type GraphIdBrand = 'GraphId'
export type OutputIdBrand = 'OutputId'
export type MemberIdBrand = 'MemberId'
export type LibraryIdBrand = 'LibraryId'
export type AuditIdBrand = 'AuditId'
export type FeedbackIdBrand = 'FeedbackId'

export type NodeId = Brand<NodeIdBrand>
export type CellId = Brand<CellIdBrand>
export type OrgId = Brand<OrgIdBrand>
export type ProjectId = Brand<ProjectIdBrand>
export type GraphId = Brand<GraphIdBrand>
export type OutputId = Brand<OutputIdBrand>
export type MemberId = Brand<MemberIdBrand>
export type LibraryId = Brand<LibraryIdBrand>
export type AuditId = Brand<AuditIdBrand>
export type FeedbackId = Brand<FeedbackIdBrand>

// ---------------------------------------------------------------------------
// Validation regexes
// ---------------------------------------------------------------------------

/** [a-z][a-z0-9-]{0,63} — canonical node/cell ID format. */
export const ID_RE = /^[a-z][a-z0-9-]{0,63}$/

/** Runtime-generated IDs: `<prefix>_<base36>_<random>` */
export const UID_RE = /^[a-z]+_[a-z0-9]+_[a-z0-9]+$/

// ---------------------------------------------------------------------------
// Constructor functions — validate at the boundary, trust thereafter.
// ---------------------------------------------------------------------------

export function NodeId(s: string): NodeId {
  if (!ID_RE.test(s)) throw new Error(`invalid NodeId: "${s}"`)
  return s as NodeId
}

export function CellId(s: string): CellId {
  if (!ID_RE.test(s)) throw new Error(`invalid CellId: "${s}"`)
  return s as CellId
}

export function OrgId(s: string): OrgId {
  if (!UID_RE.test(s)) throw new Error(`invalid OrgId: "${s}"`)
  return s as OrgId
}

export function ProjectId(s: string): ProjectId {
  if (!UID_RE.test(s)) throw new Error(`invalid ProjectId: "${s}"`)
  return s as ProjectId
}

export function GraphId(s: string): GraphId {
  if (!UID_RE.test(s)) throw new Error(`invalid GraphId: "${s}"`)
  return s as GraphId
}

export function OutputId(s: string): OutputId {
  if (!UID_RE.test(s)) throw new Error(`invalid OutputId: "${s}"`)
  return s as OutputId
}

export function MemberId(s: string): MemberId {
  if (!UID_RE.test(s)) throw new Error(`invalid MemberId: "${s}"`)
  return s as MemberId
}

export function LibraryId(s: string): LibraryId {
  if (!UID_RE.test(s)) throw new Error(`invalid LibraryId: "${s}"`)
  return s as LibraryId
}

export function AuditId(s: string): AuditId {
  if (!UID_RE.test(s)) throw new Error(`invalid AuditId: "${s}"`)
  return s as AuditId
}

export function FeedbackId(s: string): FeedbackId {
  if (!UID_RE.test(s)) throw new Error(`invalid FeedbackId: "${s}"`)
  return s as FeedbackId
}

// ---------------------------------------------------------------------------
// KnotVector — guaranteed non-decreasing at construction time.
// ---------------------------------------------------------------------------

/**
 * A NURBS knot vector. Branded as `KnotVector` with a non-decreasing
 * invariant enforced at construction. `[0, 0, 0, 1, 1, 1]` is valid;
 * `[3, 1, 2]` is refused.
 */
export type KnotVector = number[] & { __brand: 'KnotVector' }

export function KnotVector(knots: number[]): KnotVector {
  for (let i = 1; i < knots.length; i++) {
    if (knots[i]! < knots[i - 1]!) {
      throw new Error(`invalid KnotVector: not non-decreasing at index ${i}`)
    }
  }
  return knots as KnotVector
}

// ---------------------------------------------------------------------------
// Type guards
// ---------------------------------------------------------------------------

export function isNodeId(s: string): s is NodeId {
  return ID_RE.test(s)
}

export function isCellId(s: string): s is CellId {
  return ID_RE.test(s)
}

export function isOrgId(s: string): s is OrgId {
  return UID_RE.test(s)
}

export function isProjectId(s: string): s is ProjectId {
  return UID_RE.test(s)
}

export function isGraphId(s: string): s is GraphId {
  return UID_RE.test(s)
}

export function isOutputId(s: string): s is OutputId {
  return UID_RE.test(s)
}

export function isMemberId(s: string): s is MemberId {
  return UID_RE.test(s)
}

export function isLibraryId(s: string): s is LibraryId {
  return UID_RE.test(s)
}

export function isAuditId(s: string): s is AuditId {
  return UID_RE.test(s)
}

export function isFeedbackId(s: string): s is FeedbackId {
  return UID_RE.test(s)
}

export function isKnotVector(knots: number[]): knots is KnotVector {
  for (let i = 1; i < knots.length; i++) {
    if (knots[i]! < knots[i - 1]!) return false
  }
  return true
}
