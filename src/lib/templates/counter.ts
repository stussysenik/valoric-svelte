// Counter template — a simple counter app as IR.
// Faithful port of samples/counter-app.ir from valoric/.

import type { App } from '$core/ir.js'

export function counterTemplate(): App {
  return {
    v: 1,
    cells: [
      {
        id: 'count',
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
          id: 'counter-text',
          pos: 'a',
          k: { t: 'NText', content: '$count' },
        },
        {
          id: 'increment-btn',
          pos: 'b',
          k: { t: 'NButton', label: '+', act: { t: 'AIncr', cell: 'count' } },
        },
        {
          id: 'decrement-btn',
          pos: 'c',
          k: { t: 'NButton', label: '-', act: { t: 'AIncr', cell: 'count' } },
        },
      ],
    },
  }
}
