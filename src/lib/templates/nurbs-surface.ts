// NURBS surface template — generates a NURBS surface mesh using the geometry kernel.
// This is a geometry-level template (not IR) — it produces a dense mesh from sparse handles.

import {
  nurbsCylinder,
  nurbsSurfaceEvaluate,
  tessellateSurface,
  uniformKnots,
  surfaceFromHeightField,
} from '../geometry/nurbs.js'
import { controlPoint, vec3, type Mesh } from '../geometry/types.js'

/**
 * Generate a NURBS wave surface — a sinusoidal displacement of a plane.
 * Demonstrates the "generate a 3D landscape" use case.
 */
export function nurbsWaveSurface(
  width: number = 10,
  depth: number = 10,
  uCount: number = 8,
  vCount: number = 8,
  amplitude: number = 2,
  frequency: number = 2,
): Mesh {
  // Create a height field: z = amplitude * sin(2π * frequency * u) * cos(2π * frequency * v)
  const heights: number[][] = []
  for (let i = 0; i < uCount; i++) {
    const row: number[] = []
    for (let j = 0; j < vCount; j++) {
      const u = i / (uCount - 1)
      const v = j / (vCount - 1)
      const z =
        amplitude *
        Math.sin(2 * Math.PI * frequency * u) *
        Math.cos(2 * Math.PI * frequency * v)
      row.push(z)
    }
    heights.push(row)
  }

  const { controlPoints, knotsU, knotsV, p, q } = surfaceFromHeightField(
    heights,
    0,
    width,
    0,
    depth,
  )

  return tessellateSurface(controlPoints, knotsU, knotsV, p, q, 32, 32)
}

/**
 * Generate a NURBS sphere mesh.
 */
export function nurbsSphereMesh(radius: number = 3, segments: number = 16): Mesh {
  // Create a NURBS sphere using the standard exact representation
  const uCount = segments + 1
  const vCount = segments + 1
  const p = 2
  const q = 2

  const controlPoints = []
  const SQRT2_2 = Math.SQRT1_2

  for (let i = 0; i < uCount; i++) {
    const row = []
    const theta = (i / (uCount - 1)) * Math.PI // 0 to PI
    const sinTheta = Math.sin(theta)
    const cosTheta = Math.cos(theta)

    for (let j = 0; j < vCount; j++) {
      const phi = (j / (vCount - 1)) * 2 * Math.PI // 0 to 2PI
      const x = radius * sinTheta * Math.cos(phi)
      const y = radius * cosTheta
      const z = radius * sinTheta * Math.sin(phi)

      // Weight pattern for exact sphere
      const wi = i % 2 === 0 ? 1 : SQRT2_2
      const wj = j % 2 === 0 ? 1 : SQRT2_2
      row.push(controlPoint(x, y, z, wi * wj))
    }
    controlPoints.push(row)
  }

  return tessellateSurface(
    controlPoints,
    uniformKnots(uCount, p),
    uniformKnots(vCount, q),
    p,
    q,
    segments,
    segments,
  )
}

/**
 * Generate a NURBS torus mesh.
 */
export function nurbsTorusMesh(
  majorRadius: number = 3,
  minorRadius: number = 1,
  majorSegments: number = 16,
  minorSegments: number = 16,
): Mesh {
  const uCount = majorSegments + 1
  const vCount = minorSegments + 1
  const p = 2
  const q = 2

  const controlPoints = []
  const SQRT2_2 = Math.SQRT1_2

  for (let i = 0; i < uCount; i++) {
    const row = []
    const theta = (i / majorSegments) * 2 * Math.PI

    for (let j = 0; j < vCount; j++) {
      const phi = (j / minorSegments) * 2 * Math.PI
      const x = (majorRadius + minorRadius * Math.cos(phi)) * Math.cos(theta)
      const y = minorRadius * Math.sin(phi)
      const z = (majorRadius + minorRadius * Math.cos(phi)) * Math.sin(theta)

      const wi = i % 2 === 0 ? 1 : SQRT2_2
      const wj = j % 2 === 0 ? 1 : SQRT2_2
      row.push(controlPoint(x, y, z, wi * wj))
    }
    controlPoints.push(row)
  }

  return tessellateSurface(
    controlPoints,
    uniformKnots(uCount, p),
    uniformKnots(vCount, q),
    p,
    q,
    majorSegments,
    minorSegments,
  )
}

/**
 * Generate a NURBS cylinder mesh.
 */
export function nurbsCylinderMesh(
  radius: number = 2,
  height: number = 5,
  segments: number = 16,
): Mesh {
  const { controlPoints, knotsU, knotsV, p, q } = nurbsCylinder(
    radius,
    height,
    segments,
    2,
  )
  return tessellateSurface(controlPoints, knotsU, knotsV, p, q, segments, 2)
}
