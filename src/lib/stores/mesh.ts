// Store for the current 3D mesh (NURBS surface).
// The 2D IR tree and the 3D mesh are two projections of the same intent.

import { writable, type Readable } from 'svelte/store'
import type { Mesh } from '$lib/geometry/types.js'

/** The current 3D mesh to display in the ThreeViewport. null = no 3D content. */
export interface MeshStore {
  mesh: Mesh | null
  color: string
}

export const currentMesh = writable<MeshStore>({ mesh: null, color: '#5C7CFF' })

/** Set the current 3D mesh. */
export function setMesh(mesh: Mesh, color = '#5C7CFF'): void {
  currentMesh.set({ mesh, color })
}

/** Clear the current 3D mesh. */
export function clearMesh(): void {
  currentMesh.set({ mesh: null, color: '#5C7CFF' })
}
