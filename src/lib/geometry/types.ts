// types.ts — shared geometry types for the detailness spectrum.
// Lerp → Bézier → NURBS: all interpolate between control points with
// increasing expressive power. The user manipulates sparse handles;
// the dense curve/surface is always a derived fold.

/** A 3D vector. The geometry kernel is target-agnostic — Vec3 is not
 *  Three.js-specific, not DOM-specific. It's the math. */
export interface Vec3 {
  readonly x: number
  readonly y: number
  readonly z: number
}

/** A weighted control point. The weight is what makes NURBS "rational" —
 *  it lets a single surface represent both analytic shapes (circles) and
 *  free-form patches. For non-rational B-splines, weight = 1. */
export interface ControlPoint {
  readonly position: Vec3
  readonly weight: number
}

/** A triangle mesh: positions + indices + normals. This is the universal
 *  emit target — Three.js BufferGeometry, WebGL buffers, SVG paths, PNG
 *  rasters. Same IR, different detailness levels. */
export interface Mesh {
  readonly positions: readonly number[]  // flat [x,y,z, x,y,z, ...]
  readonly indices: readonly number[]    // triangle indices
  readonly normals: readonly number[]    // flat [nx,ny,nz, ...]
}

/** A point on a curve, with its tangent (for orientation frames). */
export interface CurveSample {
  readonly position: Vec3
  readonly tangent: Vec3
}

/** A point on a surface, with its normal + tangent frame. */
export interface SurfaceSample {
  readonly position: Vec3
  readonly normal: Vec3
  readonly tangentU: Vec3
  readonly tangentV: Vec3
}

export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z }
}

export function controlPoint(x: number, y: number, z: number, weight = 1): ControlPoint {
  return { position: vec3(x, y, z), weight }
}

/** A mesh with no data — the zero value. */
export function emptyMesh(): Mesh {
  return { positions: [], indices: [], normals: [] }
}
