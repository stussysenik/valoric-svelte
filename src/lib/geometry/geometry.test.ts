// Geometry kernel tests — prove the math works.
//
// Tests cover:
// - Known values (e.g., lerp(0, 10, 0.5) === 5)
// - Reproducibility (same input → same output, always)
// - NURBS basis functions sum to 1 (partition of unity)
// - Bezier endpoints match control points
// - Mesh bounds are correct

import { describe, it, expect } from 'vitest'
import {
  type Vec3,
  type ControlPoint,
  type Mesh,
  vec3,
  controlPoint,
  emptyMesh,
} from './types.js'
import {
  lerp,
  lerpVec3,
  inverseLerp,
  remap,
  smoothstep,
} from './lerp.js'
import {
  bezierEvaluate,
  bezierTangent,
  cubicBezier,
  bezierSample,
  cubicEasing,
} from './bezier.js'
import {
  uniformKnots,
  findKnotSpan,
  basisFunctions,
  nurbsCurveEvaluate,
  nurbsCurveTangent,
  nurbsCurveSample,
  nurbsSurfaceEvaluate,
  nurbsSurfaceNormal,
  tessellateSurface,
  surfaceFromHeightField,
  nurbsCylinder,
} from './nurbs.js'
import {
  meshBounds,
  mergeMeshes,
  transformMesh,
  identityMatrix,
  translationMatrix,
  scaleMatrix,
  rotationYMatrix,
} from './mesh.js'

// ---------------------------------------------------------------------------
// Lerp — the base case
// ---------------------------------------------------------------------------

describe('lerp', () => {
  it('interpolates between two numbers', () => {
    expect(lerp(0, 10, 0)).toBe(0)
    expect(lerp(0, 10, 0.5)).toBe(5)
    expect(lerp(0, 10, 1)).toBe(10)
    expect(lerp(-5, 5, 0.5)).toBe(0)
  })

  it('interpolates between two Vec3', () => {
    const a = vec3(0, 0, 0)
    const b = vec3(10, 20, 30)
    const mid = lerpVec3(a, b, 0.5)
    expect(mid.x).toBe(5)
    expect(mid.y).toBe(10)
    expect(mid.z).toBe(15)
  })

  it('computes inverse lerp', () => {
    expect(inverseLerp(0, 10, 5)).toBeCloseTo(0.5)
    expect(inverseLerp(0, 10, 0)).toBe(0)
    expect(inverseLerp(0, 10, 10)).toBe(1)
  })

  it('remaps values between ranges', () => {
    expect(remap(5, 0, 10, 0, 100)).toBe(50)
    expect(remap(0.5, 0, 1, 0, 360)).toBe(180)
  })

  it('smoothstep is 0 at edge0 and 1 at edge1', () => {
    expect(smoothstep(0, 1, 0)).toBe(0)
    expect(smoothstep(0, 1, 1)).toBe(1)
    expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5)
  })
})

// ---------------------------------------------------------------------------
// Bézier — recursive lerp
// ---------------------------------------------------------------------------

describe('bezier', () => {
  const p0 = vec3(0, 0, 0)
  const p1 = vec3(1, 2, 0)
  const p2 = vec3(3, 2, 0)
  const p3 = vec3(4, 0, 0)

  it('evaluates to endpoints at t=0 and t=1', () => {
    const at0 = bezierEvaluate([p0, p1, p2, p3], 0)
    const at1 = bezierEvaluate([p0, p1, p2, p3], 1)
    expect(at0.x).toBeCloseTo(p0.x)
    expect(at0.y).toBeCloseTo(p0.y)
    expect(at1.x).toBeCloseTo(p3.x)
    expect(at1.y).toBeCloseTo(p3.y)
  })

  it('is symmetric when control points are reversed', () => {
    const forward = bezierEvaluate([p0, p1, p2, p3], 0.3)
    const backward = bezierEvaluate([p3, p2, p1, p0], 0.7)
    expect(forward.x).toBeCloseTo(backward.x)
    expect(forward.y).toBeCloseTo(backward.y)
  })

  it('cubic bezier matches general evaluate', () => {
    const cubic = cubicBezier(p0, p1, p2, p3, 0.5)
    const general = bezierEvaluate([p0, p1, p2, p3], 0.5)
    expect(cubic.x).toBeCloseTo(general.x)
    expect(cubic.y).toBeCloseTo(general.y)
  })

  it('samples into n+1 points', () => {
    const samples = bezierSample([p0, p1, p2, p3], 10)
    expect(samples.length).toBe(11)
    expect(samples[0]!.x).toBeCloseTo(p0.x)
    expect(samples[10]!.x).toBeCloseTo(p3.x)
  })

  it('tangent is non-zero inside the curve', () => {
    const tangent = bezierTangent([p0, p1, p2, p3], 0.5)
    const len = Math.sqrt(tangent.x ** 2 + tangent.y ** 2 + tangent.z ** 2)
    expect(len).toBeGreaterThan(0)
  })

  it('CSS cubic-bezier easing', () => {
    // ease-in-out: cubic-bezier(0.42, 0, 0.58, 1)
    expect(cubicEasing(0.42, 0, 0.58, 1, 0)).toBeCloseTo(0)
    expect(cubicEasing(0.42, 0, 0.58, 1, 1)).toBeCloseTo(1)
  })
})

// ---------------------------------------------------------------------------
// NURBS — Cox-de Boor basis functions
// ---------------------------------------------------------------------------

describe('nurbs basis functions', () => {
  it('sum to 1 (partition of unity)', () => {
    const knots = [0, 0, 0, 0.25, 0.5, 0.75, 1, 1, 1]
    const p = 2
    for (let u = 0; u <= 1; u += 0.1) {
      const span = findKnotSpan(u, knots, p)
      const N = basisFunctions(u, span, p, knots)
      const sum = N.reduce((a, b) => a + b, 0)
      expect(sum).toBeCloseTo(1, 5)
    }
  })

  it('are non-negative', () => {
    const knots = [0, 0, 0, 0.3, 0.7, 1, 1, 1]
    const p = 2
    for (let u = 0; u <= 1; u += 0.05) {
      const span = findKnotSpan(u, knots, p)
      const N = basisFunctions(u, span, p, knots)
      for (const n of N) {
        expect(n).toBeGreaterThanOrEqual(-0.001)
      }
    }
  })

  it('findKnotSpan returns correct span', () => {
    const knots = [0, 0, 0, 0.25, 0.5, 0.75, 1, 1, 1]
    const p = 2
    expect(findKnotSpan(0, knots, p)).toBe(2)
    expect(findKnotSpan(0.3, knots, p)).toBe(3)
    expect(findKnotSpan(1, knots, p)).toBe(5)
  })

  it('uniform knots have correct length', () => {
    const n = 5  // control points
    const p = 3  // degree
    const knots = uniformKnots(n, p)
    expect(knots.length).toBe(n + p + 1)
    // Clamped: p+1 copies of 0 at start, p+1 copies of 1 at end
    for (let i = 0; i <= p; i++) {
      expect(knots[i]).toBe(0)
      expect(knots[knots.length - 1 - i]).toBe(1)
    }
  })
})

describe('nurbs curve', () => {
  // A simple quadratic NURBS curve (parabola)
  const controlPoints: ControlPoint[] = [
    controlPoint(0, 0, 0),
    controlPoint(1, 1, 0),
    controlPoint(2, 0, 0),
  ]
  const knots = [0, 0, 0, 1, 1, 1]
  const p = 2

  it('passes through endpoints (clamped)', () => {
    const start = nurbsCurveEvaluate(controlPoints, knots, p, 0)
    const end = nurbsCurveEvaluate(controlPoints, knots, p, 1)
    expect(start.x).toBeCloseTo(0)
    expect(start.y).toBeCloseTo(0)
    expect(end.x).toBeCloseTo(2)
    expect(end.y).toBeCloseTo(0)
  })

  it('is reproducible', () => {
    const a = nurbsCurveEvaluate(controlPoints, knots, p, 0.5)
    const b = nurbsCurveEvaluate(controlPoints, knots, p, 0.5)
    expect(a.x).toBeCloseTo(b.x, 10)
    expect(a.y).toBeCloseTo(b.y, 10)
  })

  it('samples into n+1 points', () => {
    const samples = nurbsCurveSample(controlPoints, knots, p, 20)
    expect(samples.length).toBe(21)
  })

  it('tangent is non-zero inside the curve', () => {
    const tangent = nurbsCurveTangent(controlPoints, knots, p, 0.5)
    const len = Math.sqrt(tangent.x ** 2 + tangent.y ** 2 + tangent.z ** 2)
    expect(len).toBeGreaterThan(0)
  })

  it('matches Bézier when knots are clamped and weights are 1', () => {
    // A cubic Bézier is a NURBS with clamped uniform knots and weight=1
    const cps: ControlPoint[] = [
      controlPoint(0, 0, 0),
      controlPoint(1, 2, 0),
      controlPoint(3, 2, 0),
      controlPoint(4, 0, 0),
    ]
    const bzKnots = [0, 0, 0, 0, 1, 1, 1, 1]
    const nurbsPt = nurbsCurveEvaluate(cps, bzKnots, 3, 0.5)
    const bzPt = bezierEvaluate([
      vec3(0, 0, 0),
      vec3(1, 2, 0),
      vec3(3, 2, 0),
      vec3(4, 0, 0),
    ], 0.5)
    expect(nurbsPt.x).toBeCloseTo(bzPt.x, 5)
    expect(nurbsPt.y).toBeCloseTo(bzPt.y, 5)
  })
})

describe('nurbs surface', () => {
  // A simple flat plane (2x2 grid)
  const controlPoints: ControlPoint[][] = [
      [controlPoint(0, 0, 0), controlPoint(0, 0, 2)],
      [controlPoint(2, 0, 0), controlPoint(2, 0, 2)],
  ]
  const knotsU = [0, 0, 1, 1]
  const knotsV = [0, 0, 1, 1]
  const p = 1
  const q = 1

  it('evaluates to control points at corners', () => {
    const c00 = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, 0, 0)
    const c11 = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, 1, 1)
    expect(c00.x).toBeCloseTo(0)
    expect(c00.z).toBeCloseTo(0)
    expect(c11.x).toBeCloseTo(2)
    expect(c11.z).toBeCloseTo(2)
  })

  it('is reproducible', () => {
    const a = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, 0.5, 0.5)
    const b = nurbsSurfaceEvaluate(controlPoints, knotsU, knotsV, p, q, 0.5, 0.5)
    expect(a.x).toBeCloseTo(b.x, 10)
    expect(a.y).toBeCloseTo(b.y, 10)
    expect(a.z).toBeCloseTo(b.z, 10)
  })

  it('normal is vertical for a flat plane', () => {
    const n = nurbsSurfaceNormal(controlPoints, knotsU, knotsV, p, q, 0.5, 0.5)
    expect(Math.abs(n.y)).toBeGreaterThan(0.9)
  })
})

describe('tessellation', () => {
  // A wavy surface (3x3 grid)
  const controlPoints: ControlPoint[][] = [
      [controlPoint(0, 0, 0), controlPoint(0, 1, 1), controlPoint(0, 0, 2)],
      [controlPoint(1, 1, 0), controlPoint(1, 2, 1), controlPoint(1, 1, 2)],
      [controlPoint(2, 0, 0), controlPoint(2, 1, 1), controlPoint(2, 0, 2)],
  ]
  const knotsU = [0, 0, 0, 1, 1, 1]
  const knotsV = [0, 0, 0, 1, 1, 1]

  it('produces correct number of triangles', () => {
    const mesh = tessellateSurface(controlPoints, knotsU, knotsV, 2, 2, 4, 4)
    // 4*4 quads * 2 triangles = 32 triangles
    expect(mesh.indices.length).toBe(32 * 3)
  })

  it('produces correct number of vertices', () => {
    const mesh = tessellateSurface(controlPoints, knotsU, knotsV, 2, 2, 4, 4)
    // (4+1)*(4+1) = 25 vertices
    expect(mesh.positions.length).toBe(25 * 3)
    expect(mesh.normals.length).toBe(25 * 3)
  })

  it('is reproducible (deterministic)', () => {
    const a = tessellateSurface(controlPoints, knotsU, knotsV, 2, 2, 4, 4)
    const b = tessellateSurface(controlPoints, knotsU, knotsV, 2, 2, 4, 4)
    expect(a.positions).toEqual(b.positions)
    expect(a.indices).toEqual(b.indices)
    expect(a.normals).toEqual(b.normals)
  })

  it('produces non-empty mesh', () => {
    const mesh = tessellateSurface(controlPoints, knotsU, knotsV, 2, 2, 4, 4)
    expect(mesh.positions.length).toBeGreaterThan(0)
    expect(mesh.indices.length).toBeGreaterThan(0)
  })
})

describe('surface from height field', () => {
  it('creates a surface from a height grid', () => {
    const heights = [
      [0, 1, 0],
      [1, 2, 1],
      [0, 1, 0],
    ]
    const { controlPoints, knotsU, knotsV, p, q } = surfaceFromHeightField(heights, 0, 2, 0, 2)
    expect(controlPoints.length).toBe(3)
    expect(controlPoints[0]!.length).toBe(3)
    expect(p).toBe(2)
    expect(q).toBe(2)
  })
})

describe('nurbs cylinder', () => {
  it('creates a cylinder with correct control point count', () => {
    const { controlPoints, knotsU, knotsV, p, q } = nurbsCylinder(1, 2, 8, 4)
    expect(controlPoints.length).toBe(9)
    expect(controlPoints[0]!.length).toBe(2)
    expect(p).toBe(2)
    expect(q).toBe(1)
  })

  it('tessellates a cylinder into a valid mesh', () => {
    const { controlPoints, knotsU, knotsV, p, q } = nurbsCylinder(1, 2, 8, 4)
    const mesh = tessellateSurface(controlPoints, knotsU, knotsV, p, q, 16, 4)
    expect(mesh.positions.length).toBeGreaterThan(0)
    expect(mesh.indices.length).toBeGreaterThan(0)
  })
})

// ---------------------------------------------------------------------------
// Mesh utilities
// ---------------------------------------------------------------------------

describe('mesh utilities', () => {
  const meshA: Mesh = {
    positions: [0, 0, 0, 1, 0, 0, 0, 1, 0],
    indices: [0, 1, 2],
    normals: [0, 0, 1, 0, 0, 1, 0, 0, 1],
  }
  const meshB: Mesh = {
    positions: [2, 0, 0, 3, 0, 0, 2, 1, 0],
    indices: [0, 1, 2],
    normals: [0, 0, 1, 0, 0, 1, 0, 0, 1],
  }

  it('compute bounding box', () => {
    const bounds = meshBounds(meshA)
    expect(bounds.min.x).toBe(0)
    expect(bounds.max.x).toBe(1)
    expect(bounds.center.x).toBeCloseTo(0.5)
  })

  it('merge two meshes', () => {
    const merged = mergeMeshes([meshA, meshB])
    expect(merged.positions.length).toBe(18)
    expect(merged.indices.length).toBe(6)
    // Second mesh indices are offset by 3
    expect(merged.indices[3]).toBe(3)
  })

  it('transform mesh by translation', () => {
    const translated = transformMesh(meshA, translationMatrix(10, 0, 0))
    expect(translated.positions[0]).toBeCloseTo(10)
    expect(translated.positions[3]).toBeCloseTo(11)
  })

  it('transform mesh by scale', () => {
    const scaled = transformMesh(meshA, scaleMatrix(2))
    expect(scaled.positions[3]).toBeCloseTo(2)
    expect(scaled.positions[7]).toBeCloseTo(2)
  })

  it('identity transform is a no-op', () => {
    const result = transformMesh(meshA, identityMatrix())
    expect(result.positions).toEqual(meshA.positions)
  })

  it('rotation preserves distances', () => {
    const rotated = transformMesh(meshA, rotationYMatrix(Math.PI / 2))
    // The distance from origin should be preserved
    const orig = meshA.positions
    const dist = Math.sqrt(orig[0]! ** 2 + orig[1]! ** 2 + orig[2]! ** 2)
    const newDist = Math.sqrt(
      rotated.positions[0]! ** 2 + rotated.positions[1]! ** 2 + rotated.positions[2]! ** 2,
    )
    expect(newDist).toBeCloseTo(dist)
  })
})

// ---------------------------------------------------------------------------
// Reproducibility — the fold property
// ---------------------------------------------------------------------------

describe('reproducibility (the fold property)', () => {
  it('lerp is deterministic', () => {
    const results = Array.from({ length: 100 }, () => lerp(0, 10, 0.3))
    const allSame = results.every((r) => r === results[0])
    expect(allSame).toBe(true)
  })

  it('bezier is deterministic', () => {
    const points = [vec3(0, 0, 0), vec3(1, 2, 0), vec3(3, 2, 0), vec3(4, 0, 0)]
    const results = Array.from({ length: 100 }, () => bezierEvaluate(points, 0.5))
    const allSame = results.every((r) => r.x === results[0]!.x && r.y === results[0]!.y)
    expect(allSame).toBe(true)
  })

  it('nurbs curve is deterministic', () => {
    const cps = [controlPoint(0, 0, 0), controlPoint(1, 1, 0), controlPoint(2, 0, 0)]
    const knots = [0, 0, 0, 1, 1, 1]
    const results = Array.from({ length: 100 }, () => nurbsCurveEvaluate(cps, knots, 2, 0.5))
    const allSame = results.every((r) => r.x === results[0]!.x && r.y === results[0]!.y)
    expect(allSame).toBe(true)
  })

  it('tessellation is deterministic', () => {
    const cps: ControlPoint[][] = [
        [controlPoint(0, 0, 0), controlPoint(0, 0, 1)],
        [controlPoint(1, 0, 0), controlPoint(1, 0, 1)],
    ]
    const a = tessellateSurface(cps, [0, 0, 1, 1], [0, 0, 1, 1], 1, 1, 2, 2)
    const b = tessellateSurface(cps, [0, 0, 1, 1], [0, 0, 1, 1], 1, 1, 2, 2)
    expect(a.positions).toEqual(b.positions)
    expect(a.indices).toEqual(b.indices)
  })
})
