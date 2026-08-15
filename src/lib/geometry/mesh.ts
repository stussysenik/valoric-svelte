// mesh.ts — mesh utilities: merge, transform, compute bounds.
// The dense mesh is the fold output; these utilities prepare it for emit.

import { type Mesh, type Vec3 } from './types.js'

/** Compute the axis-aligned bounding box of a mesh.
 *  Used for camera framing, hit-testing, and layout. */
export function meshBounds(mesh: Mesh): {
  min: Vec3
  max: Vec3
  center: Vec3
  size: Vec3
} {
  const positions = mesh.positions
  if (positions.length === 0) {
    return { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 }, center: { x: 0, y: 0, z: 0 }, size: { x: 0, y: 0, z: 0 } }
  }

  let minX = Infinity, minY = Infinity, minZ = Infinity
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity

  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i]!
    const y = positions[i + 1]!
    const z = positions[i + 2]!
    if (x < minX) minX = x
    if (y < minY) minY = y
    if (z < minZ) minZ = z
    if (x > maxX) maxX = x
    if (y > maxY) maxY = y
    if (z > maxZ) maxZ = z
  }

  const min = { x: minX, y: minY, z: minZ }
  const max = { x: maxX, y: maxY, z: maxZ }
  const size = { x: max.x - min.x, y: max.y - min.y, z: max.z - min.z }
  const center = { x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2 }
  return { min, max, center, size }
}

/** Merge multiple meshes into one (for multi-object scenes).
 *  Offsets indices to account for merged position arrays. */
export function mergeMeshes(meshes: readonly Mesh[]): Mesh {
  const positions: number[] = []
  const indices: number[] = []
  const normals: number[] = []
  let offset = 0

  for (const mesh of meshes) {
    positions.push(...mesh.positions)
    normals.push(...mesh.normals)
    for (const idx of mesh.indices) {
      indices.push(idx + offset)
    }
    offset += mesh.positions.length / 3
  }

  return { positions, indices, normals }
}

/** Transform every vertex of a mesh by a 4x4 matrix (column-major).
 *  Used for scene graph transforms (translate, rotate, scale). */
export function transformMesh(mesh: Mesh, m: readonly number[]): Mesh {
  const positions: number[] = []
  const normals: number[] = []

  for (let i = 0; i < mesh.positions.length; i += 3) {
    const x = mesh.positions[i]!
    const y = mesh.positions[i + 1]!
    const z = mesh.positions[i + 2]!
    // Homogeneous transform
    positions.push(
      m[0]! * x + m[4]! * y + m[8]! * z + m[12]!,
      m[1]! * x + m[5]! * y + m[9]! * z + m[13]!,
      m[2]! * x + m[6]! * y + m[10]! * z + m[14]!,
    )
  }

  // Transform normals (ignore translation, use upper 3x3)
  for (let i = 0; i < mesh.normals.length; i += 3) {
    const x = mesh.normals[i]!
    const y = mesh.normals[i + 1]!
    const z = mesh.normals[i + 2]!
    normals.push(
      m[0]! * x + m[4]! * y + m[8]! * z,
      m[1]! * x + m[5]! * y + m[9]! * z,
      m[2]! * x + m[6]! * y + m[10]! * z,
    )
  }

  return { positions, indices: [...mesh.indices], normals }
}

/** Identity matrix (4x4, column-major). */
export function identityMatrix(): number[] {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]
}

/** Translation matrix (4x4, column-major). */
export function translationMatrix(tx: number, ty: number, tz: number): number[] {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    tx, ty, tz, 1,
  ]
}

/** Uniform scale matrix (4x4, column-major). */
export function scaleMatrix(s: number): number[] {
  return [
    s, 0, 0, 0,
    0, s, 0, 0,
    0, 0, s, 0,
    0, 0, 0, 1,
  ]
}

/** Y-axis rotation matrix (4x4, column-major). */
export function rotationYMatrix(angle: number): number[] {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [
    c, 0, -s, 0,
    0, 1, 0, 0,
    s, 0, c, 0,
    0, 0, 0, 1,
  ]
}
