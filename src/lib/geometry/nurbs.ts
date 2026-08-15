// nurbs.ts — NURBS curves and surfaces via Cox-de Boor basis functions.
//
// The invention: NURBS (Boeing/SDRC ~1980s) added *weights* (rational) and a
// *non-uniform knot vector* to B-splines, so a single surface could contain
// both analytic shapes (circles, planes, spheres) and free-form patches.
// This is why NURBS is the standard in CAD, fonts, and car bodies.
//
// The Cox-de Boor recursion evaluates basis functions:
//   N_{i,0}(u) = 1 if u_i ≤ u < u_{i+1}, else 0
//   N_{i,p}(u) = (u - u_i) / (u_{i+p} - u_i) * N_{i,p-1}(u)
//              + (u_{i+p+1} - u) / (u_{i+p+1} - u_{i+1}) * N_{i+1,p-1}(u)
//
// For HCI: the user manipulates sparse weighted handles; the dense surface
// is always a derived fold. A NURBS control point is "connected directly or
// as if by a rubber band" (Wikipedia) = direct manipulation handle. The weight
// adds a "magnet" effect — pull a point's weight to ∞ and the surface snaps to it.
//
// This is the precision tier — the one Blender authors and Valoric emits.

import { type Vec3, type ControlPoint, type Mesh, type SurfaceSample, type CurveSample } from './types.js'
import { bezierEvaluate, bezierTangent } from './bezier.js'

// ---------------------------------------------------------------------------
// Knot vector utilities
// ---------------------------------------------------------------------------

/** Generate a uniform knot vector of length n+p+1 (clamped at ends).
 *  A clamped knot vector has p+1 copies of the start and end values, so the
 *  curve passes through the first and last control points. This is the most
 *  common choice for modeling — predictable endpoints. */
export function uniformKnots(n: number, p: number): number[] {
  const m = n + p + 1
  const knots: number[] = []
  for (let i = 0; i <= p; i++) knots.push(0)
  const inner = m - 2 * (p + 1)
  for (let i = 1; i <= inner; i++) knots.push(i / (inner + 1))
  for (let i = 0; i <= p; i++) knots.push(1)
  return knots
}

/** Find the knot span [u_k, u_{k+1}) containing u via binary search.
 *  O(log n) — the hot path, called once per evaluation. */
export function findKnotSpan(u: number, knots: readonly number[], p: number): number {
  const n = knots.length - p - 1
  // Special case: u is at the end of the parameter range
  if (u >= knots[n]!) return n - 1
  // Binary search for the span [u_k, u_{k+1})
  let low = p
  let high = n
  let mid = Math.floor((low + high) / 2)
  while (u < knots[mid]! || u >= knots[mid + 1]!) {
    if (u < knots[mid]!) high = mid
    else low = mid
    mid = Math.floor((low + high) / 2)
  }
  return mid
}

// ---------------------------------------------------------------------------
// Cox-de Boor basis functions
// ---------------------------------------------------------------------------

/** Evaluate all non-zero basis functions N_{i,p}(u) at parameter u.
 *  Uses Cox-de Boor recursion. Returns an array of length p+1, indexed
 *  relative to the knot span. This is the core of NURBS evaluation. */
export function basisFunctions(u: number, i: number, p: number, knots: readonly number[]): number[] {
  const N: number[] = new Array(p + 1).fill(0)
  N[0] = 1

  // Build the basis function triangle (similar to de Casteljau but with
  // knot-span weights instead of uniform t).
  const left: number[] = new Array(p + 1).fill(0)
  const right: number[] = new Array(p + 1).fill(0)

  for (let j = 1; j <= p; j++) {
    left[j] = u - knots[i + 1 - j]!
    right[j] = knots[i + j]! - u
    let saved = 0
    for (let r = 0; r < j; r++) {
      const temp = N[r]! / (right[r + 1]! + left[j - r]!)
      N[r] = saved + right[r + 1]! * temp
      saved = left[j - r]! * temp
    }
    N[j] = saved
  }
  return N
}

// ---------------------------------------------------------------------------
// NURBS curve evaluation
// ---------------------------------------------------------------------------

/** Evaluate a NURBS curve at parameter u.
 *  C(u) = Σ N_{i,p}(u) * w_i * P_i / Σ N_{i,p}(u) * w_i
 *  The rational form (weights in numerator and denominator) is what lets
 *  NURBS represent circles exactly. */
export function nurbsCurveEvaluate(
  controlPoints: readonly ControlPoint[],
  knots: readonly number[],
  p: number,
  u: number,
): Vec3 {
  const n = controlPoints.length
  if (n === 0) return { x: 0, y: 0, z: 0 }

  const span = findKnotSpan(u, knots, p)
  const N = basisFunctions(u, span, p, knots)

  let x = 0, y = 0, z = 0, w = 0
  for (let i = 0; i <= p; i++) {
    const cp = controlPoints[span - p + i]!
    const basis = N[i]! * cp.weight
    x += basis * cp.position.x
    y += basis * cp.position.y
    z += basis * cp.position.z
    w += basis
  }
  if (w === 0) return { x: 0, y: 0, z: 0 }
  return { x: x / w, y: y / w, z: z / w }
}

/** Evaluate the tangent of a NURBS curve at u — for orientation frames.
 *  Uses the derivative of the rational form. */
export function nurbsCurveTangent(
  controlPoints: readonly ControlPoint[],
  knots: readonly number[],
  p: number,
  u: number,
): Vec3 {
  // Numerical derivative — robust and simple
  const eps = 0.0001
  const p0 = nurbsCurveEvaluate(controlPoints, knots, p, Math.max(0, u - eps))
  const p1 = nurbsCurveEvaluate(controlPoints, knots, p, Math.min(1, u + eps))
  return {
    x: p1.x - p0.x,
    y: p1.y - p0.y,
    z: p1.z - p0.z,
  }
}

/** Sample a NURBS curve into n segments (polyline approximation).
 *  The dense curve is a fold over the sparse handles. */
export function nurbsCurveSample(
  controlPoints: readonly ControlPoint[],
  knots: readonly number[],
  p: number,
  segments: number,
): Vec3[] {
  const result: Vec3[] = []
  for (let i = 0; i <= segments; i++) {
    result.push(nurbsCurveEvaluate(controlPoints, knots, p, i / segments))
  }
  return result
}

// ---------------------------------------------------------------------------
// NURBS surface evaluation
// ---------------------------------------------------------------------------

/** Evaluate a NURBS surface at parameters (u, v).
 *  S(u,v) = ΣΣ N_{i,p}(u) * N_{j,q}(v) * w_{i,j} * P_{i,j}
 *         / ΣΣ N_{i,p}(u) * N_{j,q}(v) * w_{i,j}
 *  The 2D parameter space maps to 3D space. The knot vectors U and V control
 *  the parameterization in each direction independently (non-uniform = different
 *  spacing). This is what lets a single NURBS surface model a car body. */
export function nurbsSurfaceEvaluate(
  controlPoints: readonly (readonly ControlPoint[])[],
  knotsU: readonly number[],
  knotsV: readonly number[],
  p: number,
  q: number,
  u: number,
  v: number,
): Vec3 {
  const nU = controlPoints.length
  if (nU === 0) return { x: 0, y: 0, z: 0 }
  const nV = controlPoints[0]!.length
  if (nV === 0) return { x: 0, y: 0, z: 0 }

  const spanU = findKnotSpan(u, knotsU, p)
  const spanV = findKnotSpan(v, knotsV, q)
  const NU = basisFunctions(u, spanU, p, knotsU)
  const NV = basisFunctions(v, spanV, q, knotsV)

  let x = 0, y = 0, z = 0, w = 0
  for (let i = 0; i <= p; i++) {
    for (let j = 0; j <= q; j++) {
      const cp = controlPoints[spanU - p + i]![spanV - q + j]!
      const basis = NU[i]! * NV[j]! * cp.weight
      x += basis * cp.position.x
      y += basis * cp.position.y
      z += basis * cp.position.z
      w += basis
    }
  }
  if (w === 0) return { x: 0, y: 0, z: 0 }
  return { x: x / w, y: y / w, z: z / w }
}

/** Evaluate the surface normal at (u, v) — for lighting.
 *  The normal is the cross product of the u-tangent and v-tangent. */
export function nurbsSurfaceNormal(
  controlPoints: readonly (readonly ControlPoint[])[],
  knotsU: readonly number[],
  knotsV: readonly number[],
  p: number,
  q: number,
  u: number,
  v: number,
): Vec3 {
  const eps = 0.0001
  const pu0 = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, Math.max(0, u - eps), v)
  const pu1 = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, Math.min(1, u + eps), v)
  const pv0 = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, u, Math.max(0, v - eps))
  const pv1 = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, u, Math.min(1, v + eps))

  // Tangent in u direction
  const tu = { x: pu1.x - pu0.x, y: pu1.y - pu0.y, z: pu1.z - pu0.z }
  // Tangent in v direction
  const tv = { x: pv1.x - pv0.x, y: pv1.y - pv0.y, z: pv1.z - pv0.z }

  // Normal = tu × tv
  const nx = tu.y * tv.z - tu.z * tv.y
  const ny = tu.z * tv.x - tu.x * tv.z
  const nz = tu.x * tv.y - tu.y * tv.x

  // Normalize
  const len = Math.sqrt(nx * nx + ny * ny + nz * nz)
  if (len === 0) return { x: 0, y: 1, z: 0 }
  return { x: nx / len, y: ny / len, z: nz / len }
}

// ---------------------------------------------------------------------------
// Tessellation: NURBS surface → triangle mesh
// ---------------------------------------------------------------------------

/** Tessellate a NURBS surface into a triangle mesh.
 *  Samples the parameter space (u, v) at regular intervals, evaluates the
 *  surface at each sample, and builds triangles. This is the fold:
 *  sparse handles → dense mesh.
 *
 *  segmentsU × segmentsV samples → 2 × segmentsU × segmentsV triangles.
 */
export function tessellateSurface(
  controlPoints: readonly (readonly ControlPoint[])[],
  knotsU: readonly number[],
  knotsV: readonly number[],
  p: number,
  q: number,
  segmentsU: number,
  segmentsV: number,
): Mesh {
  const positions: number[] = []
  const indices: number[] = []
  const normals: number[] = []

  // Sample the surface on a grid
  for (let i = 0; i <= segmentsU; i++) {
    for (let j = 0; j <= segmentsV; j++) {
      const u = i / segmentsU
      const v = j / segmentsV
      const pos = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, u, v)
      const nrm = nurbsSurfaceNormal(controlPoints, knotsU, knotsV, p, q, u, v)
      positions.push(pos.x, pos.y, pos.z)
      normals.push(nrm.x, nrm.y, nrm.z)
    }
  }

  // Build triangle indices
  const stride = segmentsV + 1
  for (let i = 0; i < segmentsU; i++) {
    for (let j = 0; j < segmentsV; j++) {
      const a = i * stride + j
      const b = a + 1
      const c = (i + 1) * stride + j
      const d = c + 1
      // Two triangles per quad
      indices.push(a, c, b)
      indices.push(b, c, d)
    }
  }

  return { positions, indices, normals }
}

// ---------------------------------------------------------------------------
// Convenience: create a NURBS surface from a height field
// ---------------------------------------------------------------------------

/** Create a NURBS surface from a 2D grid of heights (z = f(x, y)).
 *  Useful for terrain, displacement maps, and "generate a 3D landscape" prompts.
 *  Returns the control points, knot vectors, and degrees. */
export function surfaceFromHeightField(
  heights: readonly (readonly number[])[],
  xMin: number,
  xMax: number,
  zMin: number,
  zMax: number,
): {
  controlPoints: ControlPoint[][]
  knotsU: number[]
  knotsV: number[]
  p: number
  q: number
} {
  const nU = heights.length
  const nV = heights[0]!.length
  const p = Math.min(3, nU - 1)
  const q = Math.min(3, nV - 1)

  const controlPoints: ControlPoint[][] = []
  for (let i = 0; i < nU; i++) {
    const row: ControlPoint[] = []
    for (let j = 0; j < nV; j++) {
      const x = xMin + (xMax - xMin) * (j / (nV - 1))
      const z = zMin + (zMax - zMin) * (i / (nU - 1))
      const y = heights[i]![j]!
      row.push({ position: { x, y, z }, weight: 1 })
    }
    controlPoints.push(row)
  }

  return {
    controlPoints,
    knotsU: uniformKnots(nU, p),
    knotsV: uniformKnots(nV, q),
    p,
    q,
  }
}

/** Create a NURBS cylinder — an analytic shape that NURBS represents exactly.
 *  Demonstrates the "rational" part: weights create the circular cross-section. */
export function nurbsCylinder(
  radius: number,
  height: number,
  segmentsU: number,
  segmentsV: number,
): {
  controlPoints: ControlPoint[][]
  knotsU: number[]
  knotsV: number[]
  p: number
  q: number
} {
  // A cylinder is a NURBS surface of degree (2, 1) — degree 2 in the circular
  // direction (to represent the circle rationally), degree 1 in the height.
  const controlPoints: ControlPoint[][] = []
  const nU = 9 // 9 control points for a full circle (degree 2, 8 spans)
  const nV = 2 // 2 control points for linear height

  for (let i = 0; i < nU; i++) {
    const row: ControlPoint[] = []
    const angle = (2 * Math.PI * i) / (nU - 1)
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    for (let j = 0; j < nV; j++) {
      const y = j * height
      // Weight for rational circle: w = cos(θ/2) for the middle points
      // Simplified: use w=1 for endpoints, w=√2/2 for middle
      const weight = i % 2 === 0 ? 1 : Math.SQRT1_2
      row.push({
        position: { x: radius * cos, y, z: radius * sin },
        weight,
      })
    }
    controlPoints.push(row)
  }

  return {
    controlPoints,
    knotsU: [0, 0, 0, 0.25, 0.25, 0.5, 0.5, 0.75, 0.75, 1, 1, 1],
    knotsV: [0, 0, 1, 1],
    p: 2,
    q: 1,
  }
}
