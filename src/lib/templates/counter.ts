// Counter template — a simple counter app as IR.
// Faithful port of samples/counter-app.ir from valoric/.

import type { App } from '$core/ir.js'
import { CellId as CellIdCtor, NodeId as NodeIdCtor } from '$core/ids.js'

export function counterTemplate(): App {
  return {
    v: 1,
    cells: [
      {
        id: CellIdCtor('count'),
        ty: { t: 'TInt' },
        init: { t: 'VInt', i: 0 },
      },
    ],
    edges: [],
    root: {
      t: 'NStack',
      dir: 'dv',
      gap: 'between',
      kids: [
        {
          id: NodeIdCtor('counter-text'),
          pos: 'a',
          k: { t: 'NText', content: '$count' },
        },
        {
          id: NodeIdCtor('increment-btn'),
          pos: 'b',
          k: { t: 'NButton', label: '+', act: { t: 'AIncr', cell: CellIdCtor('count') } },
        },
        {
          id: NodeIdCtor('decrement-btn'),
          pos: 'c',
          k: { t: 'NButton', label: '-', act: { t: 'AIncr', cell: CellIdCtor('count') } },
        },
      ],
    },
  }
}
