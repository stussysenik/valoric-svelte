// Landing template — a landing page as IR.
// Demonstrates: hero, features, pricing sections.

import type { App } from '$core/ir.js'
import { CellId as CellIdCtor, NodeId as NodeIdCtor } from '$core/ids.js'

export function landingTemplate(): App {
  return {
    v: 1,
    cells: [],
    edges: [],
    root: {
      t: 'NScreen',
      title: 'Landing',
      kids: [
        {
          id: NodeIdCtor('hero'),
          pos: 'a',
          k: {
            t: 'NStack',
            dir: 'dv',
            gap: 'between',
            kids: [
              {
                id: NodeIdCtor('hero-title'),
                pos: 'a',
                k: { t: 'NText', content: 'Build beautiful apps, instantly' },
              },
              {
                id: NodeIdCtor('hero-subtitle'),
                pos: 'b',
                k: { t: 'NText', content: 'Describe what you want. AI designs it. You ship it.' },
              },
              {
                id: NodeIdCtor('cta-btn'),
                pos: 'c',
                k: { t: 'NButton', label: 'Get Started', act: { t: 'AIncr', cell: CellIdCtor('root') } },
              },
            ],
          },
        },
        {
          id: NodeIdCtor('features'),
          pos: 'b',
          k: {
            t: 'NGrid',
            cols: 'c3',
            gap: 'between',
            kids: [
              {
                id: NodeIdCtor('feat-1'),
                pos: 'a',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'within',
                  kids: [
                    { id: NodeIdCtor('feat-1-title'), pos: 'a', k: { t: 'NText', content: 'Visual Editor' } },
                    { id: NodeIdCtor('feat-1-desc'), pos: 'b', k: { t: 'NText', content: 'Drag, resize, and style with pixel precision.' } },
                  ],
                },
              },
              {
                id: NodeIdCtor('feat-2'),
                pos: 'b',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'within',
                  kids: [
                    { id: NodeIdCtor('feat-2-title'), pos: 'a', k: { t: 'NText', content: 'AI Generation' } },
                    { id: NodeIdCtor('feat-2-desc'), pos: 'b', k: { t: 'NText', content: 'Describe your idea. Watch it come to life.' } },
                  ],
                },
              },
              {
                id: NodeIdCtor('feat-3'),
                pos: 'c',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'within',
                  kids: [
                    { id: NodeIdCtor('feat-3-title'), pos: 'a', k: { t: 'NText', content: 'Multi-Platform' } },
                    { id: NodeIdCtor('feat-3-desc'), pos: 'b', k: { t: 'NText', content: 'One document, every screen. Web, mobile, desktop.' } },
                  ],
                },
              },
            ],
          },
        },
      ],
    },
  }
}
