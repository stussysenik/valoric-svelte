// scene.ts — SceneGraph types for the Three.js emit target.
//
// The SceneGraph is a target-agnostic representation of a 3D scene.
// It's testable without Three.js (which needs a DOM/canvas).
// The renderer converts this to Three.js objects at runtime.

import { type Vec3 } from '$lib/geometry/types.js'

/** A geometry specification: positions + indices + normals. */
export interface GeometrySpec {
  readonly positions: readonly number[]
  readonly indices: readonly number[]
  readonly normals: readonly number[]
}

/** A PBR material specification. */
export interface MaterialSpec {
  readonly color: number      // hex color (0xRRGGBB)
  readonly metalness: number  // 0-1
  readonly roughness: number  // 0-1
  readonly opacity: number    // 0-1
}

/** A mesh in the scene. */
export interface MeshNode {
  readonly geometry: GeometrySpec
  readonly material: number     // index into SceneGraph.materials
  readonly transform: readonly number[]  // 4x4 matrix (column-major)
}

/** A light in the scene. */
export interface LightNode {
  readonly type: 'ambient' | 'directional' | 'point'
  readonly color: number
  readonly intensity: number
  readonly transform: readonly number[]
}

/** A camera in the scene. */
export interface CameraNode {
  readonly type: 'perspective' | 'orthographic'
  readonly fov: number
  readonly near: number
  readonly far: number
  readonly transform: readonly number[]
}

/** The complete scene graph. */
export interface SceneGraph {
  readonly meshes: readonly MeshNode[]
  readonly lights: readonly LightNode[]
  readonly cameras: readonly CameraNode[]
  readonly materials: readonly MaterialSpec[]
}

/** Create an empty scene graph. */
export function emptyScene(): SceneGraph {
  return { meshes: [], lights: [], cameras: [], materials: [] }
}

/** Create a default PBR material. */
export function defaultMaterial(): MaterialSpec {
  return { color: 0x808080, metalness: 0.0, roughness: 0.5, opacity: 1.0 }
}

/** Create a perspective camera looking at the origin. */
export function defaultCamera(): CameraNode {
  return {
    type: 'perspective',
    fov: 50,
    near: 0.1,
    far: 1000,
    transform: [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, -10, 1,
    ],
  }
}

/** Create a default directional light. */
export function defaultLight(): LightNode {
  return {
    type: 'directional',
    color: 0xffffff,
    intensity: 1.0,
    transform: [
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      5, 5, 5, 1,
    ],
  }
}
