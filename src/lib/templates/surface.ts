// surface.ts — a NURBS surface template for the 3D viewport.
// This is the first 3D template: a wavy surface generated from a NURBS grid.

import type { App } from '$core/ir.js'
import { CellId as CellIdCtor, NodeId as NodeIdCtor, KnotVector } from '$core/ids.js'

export function surfaceTemplate(): App {
  return {
    v: 1,
    cells: [],
    edges: [],
    root: {
      t: 'NScreen',
      title: '3D Surface',
      kids: [
        {
          id: NodeIdCtor('surface-1'),
          pos: 'a',
          k: {
            t: 'NSurface',
            degreeU: 2,
            degreeV: 2,
            knotsU: KnotVector([0, 0, 0, 1, 1, 1]),
            knotsV: KnotVector([0, 0, 0, 1, 1, 1]),
            from: { t: 'XLit', v: { t: 'VStr', s: '' } },
          },
        },
      ],
    },
  }
}
