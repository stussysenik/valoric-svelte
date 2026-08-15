// Pricing template — a pricing page as IR.
// Demonstrates: grid layout, cards, CTAs.

import type { App } from '$core/ir.js'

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
          id: 'heading',
          pos: 'a',
          k: {
            t: 'NStack',
            dir: 'dv',
            gap: 'within',
            kids: [
              { id: 'title', pos: 'a', k: { t: 'NText', content: 'Simple, transparent pricing' } },
              { id: 'subtitle', pos: 'b', k: { t: 'NText', content: 'Choose the plan that fits your needs.' } },
            ],
          },
        },
        {
          id: 'tiers',
          pos: 'b',
          k: {
            t: 'NGrid',
            cols: 'c3',
            gap: 'between',
            kids: [
              {
                id: 'free',
                pos: 'a',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'groupPad',
                  kids: [
                    { id: 'free-name', pos: 'a', k: { t: 'NText', content: 'Starter' } },
                    { id: 'free-price', pos: 'b', k: { t: 'NText', content: '$0/mo' } },
                    { id: 'free-desc', pos: 'c', k: { t: 'NText', content: 'For personal projects and learning.' } },
                    { id: 'free-cta', pos: 'd', k: { t: 'NButton', label: 'Start Free', act: { t: 'AIncr', cell: 'root' } } },
                  ],
                },
              },
              {
                id: 'pro',
                pos: 'b',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'groupPad',
                  kids: [
                    { id: 'pro-name', pos: 'a', k: { t: 'NText', content: 'Pro' } },
                    { id: 'pro-price', pos: 'b', k: { t: 'NText', content: '$40/mo' } },
                    { id: 'pro-desc', pos: 'c', k: { t: 'NText', content: 'For professionals and small teams.' } },
                    { id: 'pro-cta', pos: 'd', k: { t: 'NButton', label: 'Go Pro', act: { t: 'AIncr', cell: 'root' } } },
                  ],
                },
              },
              {
                id: 'team',
                pos: 'c',
                k: {
                  t: 'NStack',
                  dir: 'dv',
                  gap: 'groupPad',
                  kids: [
                    { id: 'team-name', pos: 'a', k: { t: 'NText', content: 'Team' } },
                    { id: 'team-price', pos: 'b', k: { t: 'NText', content: '$99/mo' } },
                    { id: 'team-desc', pos: 'c', k: { t: 'NText', content: 'For growing teams and companies.' } },
                    { id: 'team-cta', pos: 'd', k: { t: 'NButton', label: 'Contact Sales', act: { t: 'AIncr', cell: 'root' } } },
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
