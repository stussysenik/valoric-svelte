// three-bridge.ts — convert geometry kernel output → Three.js scene.
// The geometry kernel is target-agnostic; this module makes it web-specific.
// Mesh (positions + indices + normals) → BufferGeometry → Mesh → Scene.

import * as THREE from 'three'
import type { Mesh, Vec3 } from './types.js'

/**
 * Convert a geometry kernel Mesh to a Three.js BufferGeometry.
 * Positions, indices, and normals are already flat arrays — direct upload.
 */
export function meshToBufferGeometry(mesh: Mesh): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry()

  // Positions: flat [x,y,z, x,y,z, ...] → Float32BufferAttribute
  const positions = new Float32Array(mesh.positions)
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  // Normals: flat [nx,ny,nz, ...] → Float32BufferAttribute
  if (mesh.normals.length > 0) {
    const normals = new Float32Array(mesh.normals)
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3))
  }

  // Indices: triangle indices (spread to convert readonly to mutable)
  geometry.setIndex([...mesh.indices])

  return geometry
}

/**
 * Convert a geometry kernel Mesh to a Three.js Mesh with a standard material.
 */
export function meshToThreeMesh(
  mesh: Mesh,
  material: THREE.Material = new THREE.MeshStandardMaterial({
    color: 0x5C7CFF,
    metalness: 0.1,
    roughness: 0.5,
    side: THREE.DoubleSide,
  }),
): THREE.Mesh {
  const geometry = meshToBufferGeometry(mesh)
  return new THREE.Mesh(geometry, material)
}

/**
 * Create a Three.js scene from a list of geometry meshes.
 * Adds default lighting (ambient + directional) and returns the scene.
 */
export function createScene(meshes: THREE.Mesh[]): THREE.Scene {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xF5F5F5)

  // Lighting: ambient + directional (key light)
  const ambient = new THREE.AmbientLight(0xFFFFFF, 0.6)
  scene.add(ambient)

  const directional = new THREE.DirectionalLight(0xFFFFFF, 0.8)
  directional.position.set(5, 10, 7)
  scene.add(directional)

  const fill = new THREE.DirectionalLight(0xFFFFFF, 0.3)
  fill.position.set(-5, 5, -5)
  scene.add(fill)

  // Add meshes
  for (const mesh of meshes) {
    scene.add(mesh)
  }

  return scene
}

/**
 * Compute the camera position to frame a mesh.
 * Uses the bounding sphere radius to set distance.
 */
export function frameCamera(
  camera: THREE.PerspectiveCamera,
  mesh: THREE.Mesh,
  offset: number = 1.5,
): void {
  const geometry = mesh.geometry
  geometry.computeBoundingSphere()
  const sphere = geometry.boundingSphere
  if (!sphere) return

  const center = sphere.center
  const radius = sphere.radius

  // Distance to frame the bounding sphere
  const fov = (camera.fov * Math.PI) / 180
  const distance = (radius / Math.sin(fov / 2)) * offset

  camera.position.set(center.x + distance, center.y + distance * 0.7, center.z + distance)
  camera.lookAt(center)
  camera.updateProjectionMatrix()
}
