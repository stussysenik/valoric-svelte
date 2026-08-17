// emit.ts — Three.js emit target: IR + geometry → SceneGraph.
//
// This is the 3D web emit pipeline. The IR is the source of truth; the
// SceneGraph is the target-agnostic representation; Three.js renders it.
//
// Pipeline:
//   IR App → walk nodes → evaluate geometry fold → build SceneGraph → Three.js

import { type App, type NodeKind } from '$core/ir.js'
import { type FoldState } from '$core/fold.js'
import { type SceneGraph, type MeshNode, type MaterialSpec, emptyScene, defaultMaterial, defaultCamera, defaultLight } from './scene.js'
import { type Mesh, vec3 } from '$lib/geometry/types.js'
import { tessellateSurface, nurbsCurveSample } from '$lib/geometry/nurbs.js'

/**
 * Emit an IR App into a SceneGraph.
 * Walks the node tree, evaluates geometry nodes, builds meshes.
 */
export function emitScene(app: App, state: FoldState | null): SceneGraph {
  let scene = emptyScene()
  scene = { ...scene, cameras: [defaultCamera()], lights: [defaultLight()], materials: [defaultMaterial()] }

  // Walk the root node and collect meshes
  const meshes: MeshNode[] = []
  collectMeshes(app.root, state, meshes, scene.materials)

  return { ...scene, meshes }
}

function collectMeshes(
  node: NodeKind,
  state: FoldState | null,
  meshes: MeshNode[],
  materials: readonly MaterialSpec[],
): void {
  switch (node.t) {
    case 'NSurface': {
      // Evaluate the NURBS surface into a mesh
      // The `from` expression evaluates to a 2D grid of control points
      // For now, use a default surface (the expression evaluator handles cell refs)
      const mesh = evaluateSurface(node, state)
      if (mesh.positions.length > 0) {
        meshes.push({
          geometry: mesh,
          material: 0,
          transform: [
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1,
          ],
        })
      }
      break
    }
    case 'NPath': {
      // Evaluate the Bézier/NURBS curve into a line mesh
      const mesh = evaluatePath(node, state)
      if (mesh.positions.length > 0) {
        meshes.push({
          geometry: mesh,
          material: 0,
          transform: [
            1, 0, 0, 0,
            0, 1, 0, 0,
            0, 0, 1, 0,
            0, 0, 0, 1,
          ],
        })
      }
      break
    }
    // Container nodes: recurse into children
    case 'NStack':
    case 'NScreen':
    case 'NGrid':
      for (const kid of node.kids) {
        collectMeshes(kid.k, state, meshes, materials)
      }
      break
    case 'NEach':
      // For each item, render children (simplified: just render once)
      for (const kid of node.kids) {
        collectMeshes(kid.k, state, meshes, materials)
      }
      break
    // Leaf nodes: no geometry
    case 'NText':
    case 'NButton':
    case 'NInput':
    case 'NImg':
    case 'NCheckout':
      break
  }
}

function evaluateSurface(node: Extract<NodeKind, { t: 'NSurface' }>, state: FoldState | null): Mesh {
  // The `from` expression evaluates to control point data.
  // For the initial implementation, create a default surface.
  // TODO: evaluate `from` expression to get actual control points
  
  // Create a grid that supports the node's degree
  // We need at least (degree+1) control points in each direction
  const nU = Math.max(node.degreeU + 1, 4)
  const nV = Math.max(node.degreeV + 1, 4)
  
  const controlPoints: { position: ReturnType<typeof vec3>; weight: number }[][] = []
  for (let i = 0; i < nU; i++) {
    const row: { position: ReturnType<typeof vec3>; weight: number }[] = []
    for (let j = 0; j < nV; j++) {
      // Create a wavy surface
      const y = Math.sin(i * 0.8) * Math.cos(j * 0.6) * 0.5 + 0.5
      row.push({ position: vec3(i, y, j), weight: 1 })
    }
    controlPoints.push(row)
  }
  
  // Generate clamped knot vectors
  const knotsU = generateKnots(nU, node.degreeU)
  const knotsV = generateKnots(nV, node.degreeV)
  
  return tessellateSurface(controlPoints, knotsU, knotsV, node.degreeU, node.degreeV, 8, 8)
}

function generateKnots(n: number, p: number): number[] {
  const m = n + p + 1
  const knots: number[] = []
  for (let i = 0; i <= p; i++) knots.push(0)
  const inner = m - 2 * (p + 1)
  for (let i = 1; i <= inner; i++) knots.push(i / (inner + 1))
  for (let i = 0; i <= p; i++) knots.push(1)
  return knots
}

function evaluatePath(node: Extract<NodeKind, { t: 'NPath' }>, state: FoldState | null): Mesh {
  // Default: a simple Bézier curve
  const controlPoints = [
    vec3(0, 0, 0),
    vec3(1, 1, 0),
    vec3(2, 1, 0),
    vec3(3, 0, 0),
  ]
  const samples = nurbsCurveSample(
    controlPoints.map(p => ({ position: p, weight: 1 })),
    [0, 0, 0, 0, 1, 1, 1, 1],
    3,
    16,
  )
  
  // Convert samples to a line mesh (positions only, no indices for lines)
  const positions: number[] = []
  for (const s of samples) {
    positions.push(s.x, s.y, s.z)
  }
  
  return { positions, indices: [], normals: [] }
}
