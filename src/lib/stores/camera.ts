// Camera store — pan/zoom transform for the node-graph canvas.
// stolen from tldraw's camera model: { x, y, z } where z is zoom.

import { writable, derived, get } from 'svelte/store'

export interface Camera {
  x: number
  y: number
  z: number
}

export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 4

function createCamera() {
  const { subscribe, set, update } = writable<Camera>({ x: 0, y: 0, z: 1 })

  return {
    subscribe,
    reset: () => set({ x: 0, y: 0, z: 1 }),
    pan: (dx: number, dy: number) => update((c) => ({ ...c, x: c.x + dx, y: c.y + dy })),
    zoom: (dz: number, cx?: number, cy?: number) =>
      update((c) => {
        const newZ = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, c.z + dz))
        if (cx === undefined || cy === undefined) return { ...c, z: newZ }
        // Zoom toward cursor: adjust position so the point under cursor stays fixed
        const ratio = newZ / c.z
        return { x: cx - (cx - c.x) * ratio, y: cy - (cy - c.y) * ratio, z: newZ }
      }),
    set: (c: Camera) => set(c),
  }
}

export const camera = createCamera()

/** Convert screen coordinates to canvas coordinates. */
export function screenToCanvas(sx: number, sy: number, cam: Camera): { x: number; y: number } {
  return {
    x: (sx - cam.x) / cam.z,
    y: (sy - cam.y) / cam.z,
  }
}

/** Convert canvas coordinates to screen coordinates. */
export function canvasToScreen(cx: number, cy: number, cam: Camera): { x: number; y: number } {
  return {
    x: cx * cam.z + cam.x,
    y: cy * cam.z + cam.y,
  }
}

/** The CSS transform string for the canvas layer. */
export const cameraTransform = derived([camera], ([$cam]) =>
  `translate(${$cam.x}px, ${$cam.y}px) scale(${$cam.z})`,
)
