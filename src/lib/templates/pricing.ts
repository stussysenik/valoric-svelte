// Pricing template — a pricing page as IR.
// Demonstrates: grid layout, cards, CTAs.

import type { App } from '$core/ir.js'
import { CellId as CellIdCtor, NodeId as NodeIdCtor } from '$core/ids.js'

export function pricingTemplate(): App {
  return {
    v: 1,
    cells: [],
    edges: [],
    root: {
      t: 'NScreen',
      title: 'Pricing',
      kids: [
        {
          id: NodeIdCtor('heading'),
          pos: 'a',
          k: {
            t: 'NStack',
            dir: 'dv',
            gap: 'within',
            kids: [
              { id: NodeIdCtor('title'), pos: 'a', k: { t: 'NText', content: 'Simple, transparent pricing' } },
              { id: NodeIdCtor('subtitle'), pos: 'b', k: { t: 'NText', content: 'Choose the plan that fits your needs.' } },
            ],
          },
        },
        {
          id: NodeIdCtor('tiers'),
          pos: 'b',
          k: {
            t: 'NGrid',
            cols: 'c3',
            gap: 'between',
            kids: [
              {
                id: NodeIdCtor('free'),
                pos: 'a',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'groupPad',
                  kids: [
                    { id: NodeIdCtor('free-name'), pos: 'a', k: { t: 'NText', content: 'Starter' } },
                    { id: NodeIdCtor('free-price'), pos: 'b', k: { t: 'NText', content: '$0/mo' } },
                    { id: NodeIdCtor('free-desc'), pos: 'c', k: { t: 'NText', content: 'For personal projects and learning.' } },
                    { id: NodeIdCtor('free-cta'), pos: 'd', k: { t: 'NButton', label: 'Start Free', act: { t: 'AIncr', cell: CellIdCtor('root') } } },
                  ],
                },
              },
              {
                id: NodeIdCtor('pro'),
                pos: 'b',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'groupPad',
                  kids: [
                    { id: NodeIdCtor('pro-name'), pos: 'a', k: { t: 'NText', content: 'Pro' } },
                    { id: NodeIdCtor('pro-price'), pos: 'b', k: { t: 'NText', content: '$40/mo' } },
                    { id: NodeIdCtor('pro-desc'), pos: 'c', k: { t: 'NText', content: 'For professionals and small teams.' } },
                    { id: NodeIdCtor('pro-cta'), pos: 'd', k: { t: 'NButton', label: 'Go Pro', act: { t: 'AIncr', cell: CellIdCtor('root') } } },
                  ],
                },
              },
              {
                id: NodeIdCtor('team'),
                pos: 'c',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'groupPad',
                  kids: [
                    { id: NodeIdCtor('team-name'), pos: 'a', k: { t: 'NText', content: 'Team' } },
                    { id: NodeIdCtor('team-price'), pos: 'b', k: { t: 'NText', content: '$99/mo' } },
                    { id: NodeIdCtor('team-desc'), pos: 'c', k: { t: 'NText', content: 'For growing teams and companies.' } },
                    { id: NodeIdCtor('team-cta'), pos: 'd', k: { t: 'NButton', label: 'Contact Sales', act: { t: 'AIncr', cell: CellIdCtor('root') } } },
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
