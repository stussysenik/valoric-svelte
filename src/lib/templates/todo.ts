// Todo template — a todo list app as IR.
// Faithful port of samples/todo-app.ir from valoric/.

import type { App } from '$core/ir.js'

export function todoTemplate(): App {
  return {
    v: 1,
    cells: [
      {
        id: 'todos',
        ty: { t: 'TList', of: { t: 'TRec', fields: [{ name: 'text', ty: { t: 'TStr' } }, { name: 'done', ty: { t: 'TBool' } }] } },
        init: { t: 'VList', of: { t: 'TRec', fields: [{ name: 'text', ty: { t: 'TStr' } }, { name: 'done', ty: { t: 'TBool' } }] }, items: [] },
      },
      {
        id: 'input',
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
          id: 'input-row',
          pos: 'a',
          k: {
            t: 'NStack',
            dir: 'dh',
            gap: 'within',
            kids: [
              {
                id: 'input-field',
                pos: 'a',
                k: { t: 'NInput', cell: 'input', placeholder: 'Add a todo...' },
              },
              {
                id: 'add-btn',
                pos: 'b',
                k: { t: 'NButton', label: 'Add', act: { t: 'AAppend', list: 'todos', seq: 'input', fields: [{ name: 'text', from: { t: 'XCell', c: 'input' } }, { name: 'done', from: { t: 'XLit', v: { t: 'VBool', b: false } } }] } },
              },
            ],
          },
        },
        {
          id: 'list',
          pos: 'b',
          k: { t: 'NEach', src: 'todos', kids: [
            {
              id: 'item',
              pos: 'a',
              k: {
                t: 'NStack',
                dir: 'dh',
                gap: 'within',
                kids: [
                  {
                    id: 'check',
                    pos: 'a',
                    k: { t: 'NText', content: '☐' },
                  },
                  {
                    id: 'label',
                    pos: 'b',
                    k: { t: 'NText', content: '$input' },
                  },
                ],
              },
            },
          ]},
        },
        {
          id: 'footer',
          pos: 'c',
          k: {
            t: 'NStack',
            dir: 'dh',
            gap: 'between',
            kids: [
              {
                id: 'count',
                pos: 'a',
                k: { t: 'NText', content: '0 items' },
              },
              {
                id: 'clear',
                pos: 'b',
                k: { t: 'NButton', label: 'Clear', act: { t: 'ASet', cell: 'todos', to: { t: 'VList', of: { t: 'TRec', fields: [] }, items: [] } } },
              },
            ],
          },
        },
      ],
    },
  }
}
