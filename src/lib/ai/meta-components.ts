// Meta-components — typed builders that compose existing NodeKind primitives
// with design tokens baked in. One vocabulary powers both consumers:
//   - the offline mock (composes builders directly), and
//   - the live prompt (taught as a concrete Component vocabulary).
//
// The closed algebra is law (define-microkernel): every builder uses only the
// existing NodeKind discriminants (NStack/NGrid/NText/NButton). Design lives in
// the optional `style` seat — step, weight, fg, bg, border, radius, pad — never
// in a new node kind. No new IR, just composed, on-brand structure.

import type { NodeKind, Style, SpaceRank } from '../core/ir.js'
import { CellId, NodeId } from '../core/ids.js'

// ---------------------------------------------------------------------------
// Design tokens — the baked-in choices that make output look designed instead
// of stacked primitives. Centralized so mock and live prompt agree by construction.
// ---------------------------------------------------------------------------

const STEP = {
  caption: 'm1',
  body: '1',
  heading: '3',
  title: '4',
  display: '6',
  price: '5',
} as const

const WEIGHT = {
  regular: 'regular',
  medium: 'medium',
  bold: 'bold',
  heavy: 'heavy',
} as const

let counter = 0
/** Stable, unique node id within a generation (prefix keeps ids namespace-safe). */
function id(prefix: string): NodeId {
  counter += 1
  return NodeId(`${prefix}-${counter}`)
}

// ---------------------------------------------------------------------------
// Primitives — the atomic styled nodes the sections compose from.
// ---------------------------------------------------------------------------

function text(content: string, style: Style): NodeKind {
  return { t: 'NText', content, style }
}

function heading(content: string, step: keyof typeof STEP, weight: keyof typeof WEIGHT): NodeKind {
  return text(content, { step: STEP[step], weight: WEIGHT[weight] })
}

function body(content: string, extra?: Style): NodeKind {
  return text(content, { step: STEP.body, fg: 'ink-mid', ...extra })
}

function button(label: string, extra?: Style): NodeKind {
  return { t: 'NButton', label, act: { t: 'AIncr', cell: CellId('cta') }, ...(extra ? { style: extra } : {}) }
}

// ---------------------------------------------------------------------------
// Sections — the public builder API.
// ---------------------------------------------------------------------------

/**
 * Hero section: a vertical stack with a display-scale headline, a subhead, an
 * optional body, and an optional CTA button. Returns a single NStack.
 */
export function heroSection(
  headline: string,
  subhead: string,
  cta?: string,
  opts?: { align?: 'start' | 'center'; bg?: Style['bg'] },
): NodeKind {
  const kids: NodeKind[] = [
    heading(headline, 'display', 'bold'),
    text(subhead, { step: '3', fg: 'ink-mid' }),
  ]
  if (cta) kids.push(button(cta, { bg: 'blue-deep' }))

  return {
    t: 'NStack',
    dir: 'dv',
    gap: 'between',
    kids: kids.map((k, i) => ({ id: id('hero'), pos: String.fromCharCode(97 + i), k })),
    style: {
      align: opts?.align ?? 'center',
      pad: 'wide',
      ...(opts?.bg ? { bg: opts.bg } : {}),
      radius: 'm',
    },
  }
}

/** A single feature card: title + body in a padded stack. */
export function featureCard(title: string, desc: string): NodeKind {
  return {
    t: 'NStack',
    dir: 'dv',
    gap: 'within',
    kids: [
      { id: id('fc'), pos: 'a', k: heading(title, 'heading', 'medium') },
      { id: id('fc'), pos: 'b', k: body(desc) },
    ],
    style: { pad: 'comfy', bg: 'paper-soft', radius: 'm', border: { w: 'thin' } },
  }
}

/**
 * Feature grid: adapts column count to the number of features — c2 below three,
 * c3 at three or more. Each tile is a featureCard.
 */
export function featureGrid(features: ReadonlyArray<{ title: string; desc: string }>): NodeKind {
  const cols = features.length >= 3 ? 'c3' : 'c2'
  return {
    t: 'NGrid',
    cols,
    gap: 'between',
    kids: features.map((f, i) => ({ id: id('feat'), pos: String.fromCharCode(97 + i), k: featureCard(f.title, f.desc) })),
  }
}

/**
 * A single pricing tier. The popular flag adds emphasis (background + border);
 * the price carries a larger step than the name. CTA button is the last child.
 */
export function pricingTier(
  name: string,
  price: string,
  period: string,
  features: ReadonlyArray<string>,
  cta: string,
  popular = false,
): NodeKind {
  const kids: NodeKind[] = [
    text(name, { step: STEP.body, weight: WEIGHT.medium, fg: 'ink-mid' }),
    text(price, { step: STEP.price, weight: WEIGHT.bold }),
    ...features.map((f) => body(f)),
    button(cta, popular ? { bg: 'blue-deep' } : { bg: 'ink-heavy' }),
  ]
  return {
    t: 'NStack',
    dir: 'dv',
    gap: 'within',
    kids: kids.map((k, i) => ({ id: id('tier'), pos: String.fromCharCode(97 + i), k })),
    style: popular
      ? { pad: 'comfy', bg: 'paper-soft', border: { w: 'thick' }, radius: 'm' }
      : { pad: 'comfy', bg: 'paper-soft', radius: 'm' },
  }
}

/** A centered call-to-action banner: line of text + a button. */
export function ctaBanner(line: string, action: string): NodeKind {
  return {
    t: 'NStack',
    dir: 'dv',
    gap: 'within',
    kids: [
      { id: id('cta'), pos: 'a', k: heading(line, 'title', 'bold') },
      { id: id('cta'), pos: 'b', k: button(action, { bg: 'blue-deep' }) },
    ],
    style: { align: 'center', pad: 'wide', bg: 'ink-heavy', radius: 'm' },
  }
}

/** A single testimonial card: quote + author. */
export function testimonialCard(quote: string, author: string): NodeKind {
  return {
    t: 'NStack',
    dir: 'dv',
    gap: 'within',
    kids: [
      { id: id('tq'), pos: 'a', k: text(quote, { step: STEP.body, fg: 'ink-mid' }) },
      { id: id('tq'), pos: 'b', k: text(author, { step: STEP.caption, weight: WEIGHT.medium, fg: 'ink-soft' }) },
    ],
    style: { pad: 'comfy', bg: 'paper-soft', radius: 'm' },
  }
}

/**
 * Generic vertical section: a heading followed by arbitrary child nodes. The
 * reusable wrapper for feature grids, pricing rows, testimonial grids, etc.
 */
export function section(title: string, childKids: NodeKind[], gap: SpaceRank = 'between'): NodeKind {
  return {
    t: 'NStack',
    dir: 'dv',
    gap,
    kids: [
      { id: id('sec'), pos: 'a', k: heading(title, 'title', 'bold') },
      ...childKids.map((k, i) => ({ id: id('sec'), pos: String.fromCharCode(98 + i), k })),
    ],
    style: { pad: 'comfy' },
  }
}
