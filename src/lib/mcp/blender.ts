// Blender MCP — high-level Blender operations over the MCP protocol.
//
// Uses the transport-agnostic McpClient from ./client.ts.
// The client talks to the Blender MCP server (ahujasid/blender-mcp).
//
// API expected by mcp.test.ts:
// - BlenderMcp class: getScene, createMesh, clearScene, exportGltf, createNurbsSurface
// - meshToBlender(mesh): convert Valoric mesh to Blender format
// - blenderToMesh(obj): convert Blender object to Valoric mesh

import type { McpClient } from './client.js'
import type { Mesh, Vec3 } from '../geometry/types.js'

/** Blender object as returned by the MCP server. */
export interface BlenderObject {
  readonly name: string
  readonly type: string
  readonly location: { x: number; y: number; z: number }
  readonly rotation: { x: number; y: number; z: number }
  readonly scale: { x: number; y: number; z: number }
  readonly vertices: number[]
  readonly faces: number[]
}

/** Blender scene as returned by the MCP server. */
export interface BlenderScene {
  readonly name: string
  readonly objects: BlenderObject[]
}

/**
 * High-level Blender operations over MCP.
 * Wraps an McpClient and provides typed methods for common operations.
 */
export class BlenderMcp {
  constructor(private readonly client: McpClient) {}

  /** Get the current Blender scene (objects, transforms, geometry). */
  async getScene(): Promise<BlenderScene> {
    const result = await this.client.callTool('get_scene', {}) as unknown as BlenderScene
    return result
  }

  /** Create a mesh in Blender from Valoric geometry. */
  async createMesh(name: string, positions: number[], indices: number[]): Promise<void> {
    await this.client.callTool('create_mesh', { name, positions, indices })
  }

  /** Clear all objects from the Blender scene. */
  async clearScene(): Promise<void> {
    await this.client.callTool('clear_scene', {})
  }

  /** Export the current scene to glTF format. */
  async exportGltf(filepath: string): Promise<void> {
    await this.client.callTool('export_gltf', { filepath })
  }

  /** Create a NURBS surface in Blender. */
  async createNurbsSurface(
    name: string,
    controlPoints: { position: Vec3; weight: number }[][],
    knotsU: number[],
    knotsV: number[],
    degreeU: number,
    degreeV: number,
  ): Promise<void> {
    await this.client.callTool('create_nurbs_surface', {
      name,
      control_points: controlPoints,
      knots_u: knotsU,
      knots_v: knotsV,
      degree_u: degreeU,
      degree_v: degreeV,
    })
  }
}

/**
 * Convert a Valoric mesh to Blender format.
 * Valoric uses flat [x,y,z, ...] arrays; Blender uses the same.
 */
export function meshToBlender(mesh: Mesh): { vertices: number[]; faces: number[] } {
  return {
    vertices: [...mesh.positions],
    faces: [...mesh.indices],
  }
}

/**
 * Convert a Blender object to a Valoric mesh.
 * Computes per-vertex normals from face data.
 */
export function blenderToMesh(obj: BlenderObject): Mesh {
  const positions = obj.vertices
  const indices = obj.faces
  const normals = computeNormals(positions, indices)
  return { positions, indices, normals }
}

/**
 * Compute per-vertex normals by accumulating face normals.
 * Each face contributes its normal to all vertices it touches.
 */
function computeNormals(positions: number[], indices: number[]): number[] {
  const normals = new Array(positions.length).fill(0)

  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i]! * 3
    const i1 = indices[i + 1]! * 3
    const i2 = indices[i + 2]! * 3

    const v0 = [positions[i0]!, positions[i0 + 1]!, positions[i0 + 2]!]
    const v1 = [positions[i1]!, positions[i1 + 1]!, positions[i1 + 2]!]
    const v2 = [positions[i2]!, positions[i2 + 1]!, positions[i2 + 2]!]

    const e1 = [v1[0]! - v0[0]!, v1[1]! - v0[1]!, v1[2]! - v0[2]!]
    const e2 = [v2[0]! - v0[0]!, v2[1]! - v0[1]!, v2[2]! - v0[2]!]

    const nx = e1[1]! * e2[2]! - e1[2]! * e2[1]!
    const ny = e1[2]! * e2[0]! - e1[0]! * e2[2]!
    const nz = e1[0]! * e2[1]! - e1[1]! * e2[0]!

    for (const idx of [i0, i1, i2]) {
      normals[idx] += nx
      normals[idx + 1] += ny
      normals[idx + 2] += nz
    }
  }

  for (let i = 0; i < normals.length; i += 3) {
    const len = Math.sqrt(normals[i] ** 2 + normals[i + 1] ** 2 + normals[i + 2] ** 2)
    if (len > 0) {
      normals[i] /= len
      normals[i + 1] /= len
      normals[i + 2] /= len
    }
  }

  return normals
}
