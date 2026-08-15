// lerp.ts — linear interpolation, the base case of the detailness spectrum.
//
// The invention: `p = a + t(b-a)`, t∈[0,1]. One slider, constant-velocity
// motion. This is the seed of everything — Bézier is recursive lerp, NURBS
// is weighted recursive lerp with a knot vector.
//
// For HCI: the slider IS the direct manipulation handle. The user drags t;
// the value moves. No handles on the curve itself — the curve IS the line.

import { type Vec3 } from './types.js'

export function lerp(a: number, b: number, t: number): number {
  return a + t * (b - a)
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  }
}

/** Inverse lerp: given a value between a and b, return the t that produces it.
 *  Used for hit-testing (where on the curve did the user click?). */
export function inverseLerp(a: number, b: number, value: number): number {
  if (a === b) return 0
  return (value - a) / (b - a)
}

/** Remap a value from one range to another. The geometry kernel's workhorse
 *  for parameter space → world space conversions. */
export function remap(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  const t = inverseLerp(inMin, inMax, value)
  return lerp(outMin, outMax, t)
}

/** Smoothstep — the simplest easing. Not a lerp, but the next rung: it's a
 *  Hermite interpolation of the lerp parameter, giving zero velocity at the
 *  endpoints. This is what makes a UI feel "smooth" instead of mechanical. */
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}
