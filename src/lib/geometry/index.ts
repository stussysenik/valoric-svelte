// index.ts — public API for the geometry kernel.
//
// The detailness spectrum: Lerp → Bézier → NURBS.
// All interpolate between control points with increasing expressive power.
// For HCI: the user manipulates sparse handles; the dense curve/surface is
// always a derived fold. This module IS that fold.

export * from './types.js'
export * from './lerp.js'
export * from './bezier.js'
export * from './nurbs.js'
export * from './mesh.js'

// The geometry fold: evaluate a surface/mesh at the current parameter values.
// This is the bridge between the IR (sparse handles) and the emit target
// (dense mesh). The IR names the surface node + control point cells; this
// fold produces the point cloud / triangle mesh the renderer consumes.
export { tessellateSurface } from './nurbs.js'
export { nurbsCurveSample } from './nurbs.js'
export { bezierSample } from './bezier.js'
