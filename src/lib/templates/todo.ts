// Todo template — a todo list app as IR.
// Faithful port of samples/todo-app.ir from valoric/.

import type { App } from '$core/ir.js'
import { CellId as CellIdCtor, NodeId as NodeIdCtor } from '$core/ids.js'

export function todoTemplate(): App {
  return {
    v: 1,
    cells: [
      {
        id: CellIdCtor('todos'),
        ty: { t: 'TList', of: { t: 'TRec', fields: [{ name: 'text', ty: { t: 'TStr' } }, { name: 'done', ty: { t: 'TBool' } }] } },
        init: { t: 'VList', of: { t: 'TRec', fields: [{ name: 'text', ty: { t: 'TStr' } }, { name: 'done', ty: { t: 'TBool' } }] }, items: [] },
      },
      {
        id: CellIdCtor('input'),
        ty: { t: 'TStr' },
        init: { t: 'VStr', s: '' },
      },
    ],
    edges: [],
    root: {
      t: 'NScreen',
      title: 'Todo',
      kids: [
        {
          id: NodeIdCtor('input-row'),
          pos: 'a',
          k: {
            t: 'NStack',
            dir: 'dh',
            gap: 'within',
            kids: [
              {
                id: NodeIdCtor('input-field'),
                pos: 'a',
                k: { t: 'NInput', cell: CellIdCtor('input'), placeholder: 'Add a todo...' },
              },
              {
                id: NodeIdCtor('add-btn'),
                pos: 'b',
                k: { t: 'NButton', label: 'Add', act: { t: 'AAppend', list: CellIdCtor('todos'), seq: CellIdCtor('input'), fields: [{ name: 'text', from: { t: 'XCell', c: CellIdCtor('input') } }, { name: 'done', from: { t: 'XLit' as const, v: { t: 'VBool' as const, b: false } } }] } },
              },
            ],
          },
        },
        {
          id: NodeIdCtor('list'),
          pos: 'b',
          k: { t: 'NEach', src: CellIdCtor('todos'), kids: [
            {
              id: NodeIdCtor('item'),
              pos: 'a',
              k: {
                t: 'NStack',
                dir: 'dh',
                gap: 'within',
                kids: [
                  {
                    id: NodeIdCtor('check'),
                    pos: 'a',
                    k: { t: 'NText', content: '☐' },
                  },
                  {
                    id: NodeIdCtor('label'),
                    pos: 'b',
                    k: { t: 'NText', content: '$input' },
                  },
                ],
              },
            },
          ]},
        },
        {
          id: NodeIdCtor('footer'),
          pos: 'c',
          k: {
            t: 'NStack',
            dir: 'dh',
            gap: 'between',
            kids: [
              {
                id: NodeIdCtor('count'),
                pos: 'a',
                k: { t: 'NText', content: '0 items' },
              },
              {
                id: NodeIdCtor('clear'),
                pos: 'b',
                k: { t: 'NButton', label: 'Clear', act: { t: 'ASet', cell: CellIdCtor('todos'), to: { t: 'VList', of: { t: 'TRec', fields: [] }, items: [] } } },
              },
            ],
          },
        },
      ],
    },
  }
}
