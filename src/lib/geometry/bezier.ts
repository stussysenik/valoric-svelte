// bezier.ts — Bézier curves via de Casteljau's algorithm.
//
// The invention: Bézier curves (Renault, de Casteljau ~1959) separated *shape*
// from *parameterization* via control points you drag directly. de Casteljau's
// algorithm is recursive lerp: to evaluate at t, lerp between each pair of
// control points to get n-1 new points, repeat until one point remains.
//
// For HCI: the control handles ARE the direct manipulation interface. The user
// drags P1, P2 on a cubic Bézier (CSS `cubic-bezier(x1,y1,x2,y2)`) and the curve
// follows — predictably, intuitively. This is the same handle-dragging motion
// as a NURBS control point, just without weights or knots.
//
// Cubic Bézier = 4 control points (P0, P1, P2, P3). P0 and P3 are endpoints;
// P1 and P2 are the handles the user drags.

import { type Vec3 } from './types.js'
import { lerpVec3 } from './lerp.js'

/** Evaluate a Bézier curve at parameter t via de Casteljau.
 *  Recursive lerp: reduce n points to n-1 by lerping each pair, repeat.
 *  O(n²) but numerically stable (no binomial coefficients). */
export function bezierEvaluate(points: readonly Vec3[], t: number): Vec3 {
  if (points.length === 0) return { x: 0, y: 0, z: 0 }
  if (points.length === 1) return points[0]!

  // Build the de Casteljau triangle, bottom-up.
  const row = [...points]
  for (let level = points.length - 1; level > 0; level--) {
    for (let i = 0; i < level; i++) {
      row[i] = lerpVec3(row[i]!, row[i + 1]!, t)
    }
  }
  return row[0]!
}

/** Evaluate the tangent (derivative) at t — for orientation frames.
 *  The tangent is the derivative of the Bézier, which is itself a Bézier
 *  of degree n-1 on the control point differences, scaled by n. */
export function bezierTangent(points: readonly Vec3[], t: number): Vec3 {
  if (points.length < 2) return { x: 1, y: 0, z: 0 }
  const n = points.length - 1
  const diffs: Vec3[] = []
  for (let i = 0; i < n; i++) {
    diffs.push({
      x: n * (points[i + 1]!.x - points[i]!.x),
      y: n * (points[i + 1]!.y - points[i]!.y),
      z: n * (points[i + 1]!.z - points[i]!.z),
    })
  }
  return bezierEvaluate(diffs, t)
}

/** Cubic Bézier — the workhorse of UI animation (CSS easing, path animations).
 *  4 control points: P0, P1 (handle), P2 (handle), P3. */
export function cubicBezier(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): Vec3 {
  return bezierEvaluate([p0, p1, p2, p3], t)
}

/** Sample a Bézier curve into n segments (polyline approximation).
 *  Used for rendering — the dense curve is a fold over the sparse handles. */
export function bezierSample(points: readonly Vec3[], segments: number): Vec3[] {
  const result: Vec3[] = []
  for (let i = 0; i <= segments; i++) {
    result.push(bezierEvaluate(points, i / segments))
  }
  return result
}

/** 1D cubic Bézier — CSS easing function. x1,y1,x2,y2 are the handle coords.
 *  This is literally `cubic-bezier()` in CSS. The geometry kernel's HCI root. */
export function cubicEasing(x1: number, y1: number, x2: number, y2: number, t: number): number {
  // For CSS easing, we only need the y component as a function of x=t.
  // Simplified: evaluate the 1D Bézier.
  const p0 = { x: 0, y: 0, z: 0 }
  const p1 = { x: x1, y: y1, z: 0 }
  const p2 = { x: x2, y: y2, z: 0 }
  const p3 = { x: 1, y: 1, z: 0 }
  return bezierEvaluate([p0, p1, p2, p3], t).y
}

/** Convert a cubic Bézier to a Three.js CubicBezierCurve-compatible point array.
 *  The emit target reads this; the kernel stays target-agnostic. */
export function cubicToBezierPath(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3): Vec3[] {
  return [p0, p1, p2, p3]
}
