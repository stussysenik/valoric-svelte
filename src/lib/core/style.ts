// Style — parametric design tokens and paint → CSS translation.
// Faithful port of ds/tokens.json + kernel/scale/Scale.hx.

// ---------------------------------------------------------------------------
// Design tokens — the single source of truth for the visual system.
// ---------------------------------------------------------------------------

export const TOKENS = {
  ink: {
    100: '#141414',
    70: '#575757',
    50: '#8C8C8C',
    30: '#BDBDBD',
  },
  paper: {
    0: '#FFFFFF',
    10: '#FCFCFC',
    20: '#F5F5F5',
    30: '#EBEBEB',
    40: '#E0E0E0',
    50: '#CFCFCF',
  },
  blue: {
    10: '#EDF5FF',
    20: '#DCEBFF',
    40: '#7FC0FF',
    60: '#0D82F5',
    70: '#0A66C2',
    80: '#084C91',
  },
  amber: {
    10: '#FFF8E6',
    20: '#FFEFC4',
    40: '#FFD666',
    60: '#E8A200',
    70: '#7A5600',
  },
  green: {
    10: '#EAF8F0',
    20: '#D6F1E2',
    60: '#14AE5C',
    70: '#0E7A41',
  },
  red: {
    10: '#FDECEB',
    40: '#F4A9A4',
    60: '#E5484D',
    70: '#A82A2E',
  },
  space: {
    micro: '0.125rem',
    inline: '0.25rem',
    withinGroup: '0.5rem',
    groupPad: '0.75rem',
    betweenGroups: '1rem',
    betweenSections: '2rem',
    page: '4rem',
  },
  type: {
    step: [
      { s: 11, l: 16, w: 400 },  // -2
      { s: 12, l: 16, w: 400 },  // -1
      { s: 14, l: 20, w: 400 },  // 0
      { s: 18, l: 24, w: 600 },  // 1
      { s: 24, l: 32, w: 600 },  // 2
      { s: 32, l: 40, w: 600 },  // 3
      { s: 48, l: 56, w: 600 },  // 4
      { s: 72, l: 76, w: 600 },  // 5
    ],
  },
} as const

// ---------------------------------------------------------------------------
// Paint — a closed value for fg/bg/border/accent colors.
// ---------------------------------------------------------------------------

export type PaintRole = 'fg' | 'bg' | 'border' | 'accent' | 'ink' | 'paper' | 'shadow' | 'tint' | 'mark' | 'line'
export type Tone = 'soft' | 'mid' | 'deep' | 'subtle' | 'bold' | 'heavy'
export type PaintFamily = 'ink' | 'paper' | 'blue' | 'amber' | 'green' | 'red'

export type Paint =
  | { t: 'PRole'; r: PaintRole }
  | { t: 'PInk'; tone: Tone }
  | { t: 'PPaper'; tone: Tone }
  | { t: 'PBlue'; tone: Tone }
  | { t: 'PAmber'; tone: Tone }
  | { t: 'PGreen'; tone: Tone }
  | { t: 'PRed'; tone: Tone }

/**
 * Translate a Paint to a CSS value. This is the parametric design system
 * in action: a paint word maps to a token, not a hand-authored hex.
 */
export function paintToCss(paint: Paint): string {
  switch (paint.t) {
    case 'PRole':
      return roleToCss(paint.r)
    case 'PInk':
      return inkToCss(paint.tone)
    case 'PPaper':
      return paperToCss(paint.tone)
    case 'PBlue':
      return blueToCss(paint.tone)
    case 'PAmber':
      return amberToCss(paint.tone)
    case 'PGreen':
      return greenToCss(paint.tone)
    case 'PRed':
      return redToCss(paint.tone)
  }
}

function roleToCss(r: PaintRole): string {
  switch (r) {
    case 'fg': return TOKENS.ink[100]
    case 'bg': return TOKENS.paper[0]
    case 'border': return TOKENS.paper[40]
    case 'accent': return TOKENS.blue[60]
    case 'ink': return TOKENS.ink[100]
    case 'paper': return TOKENS.paper[0]
    case 'shadow': return 'rgba(0,0,0,0.1)'
    case 'tint': return TOKENS.blue[10]
    case 'mark': return TOKENS.amber[20]
    case 'line': return TOKENS.paper[30]
  }
}

function inkToCss(tone: Tone): string {
  switch (tone) {
    case 'subtle': return TOKENS.ink[70]
    case 'soft': return TOKENS.ink[50]
    case 'mid': return TOKENS.ink[70]
    case 'bold': return TOKENS.ink[100]
    case 'heavy': return TOKENS.ink[100]
    case 'deep': return TOKENS.ink[100]
  }
}

function paperToCss(tone: Tone): string {
  switch (tone) {
    case 'soft': return TOKENS.paper[0]
    case 'mid': return TOKENS.paper[20]
    case 'deep': return TOKENS.paper[40]
    default: return TOKENS.paper[0]
  }
}

function blueToCss(tone: Tone): string {
  switch (tone) {
    case 'soft': return TOKENS.blue[10]
    case 'mid': return TOKENS.blue[40]
    case 'deep': return TOKENS.blue[60]
    default: return TOKENS.blue[60]
  }
}

function amberToCss(tone: Tone): string {
  switch (tone) {
    case 'soft': return TOKENS.amber[10]
    case 'mid': return TOKENS.amber[40]
    case 'deep': return TOKENS.amber[60]
    default: return TOKENS.amber[60]
  }
}

function greenToCss(tone: Tone): string {
  switch (tone) {
    case 'soft': return TOKENS.green[10]
    case 'mid': return TOKENS.green[60]
    case 'deep': return TOKENS.green[70]
    default: return TOKENS.green[60]
  }
}

function redToCss(tone: Tone): string {
  switch (tone) {
    case 'soft': return TOKENS.red[10]
    case 'mid': return TOKENS.red[40]
    case 'deep': return TOKENS.red[60]
    default: return TOKENS.red[60]
  }
}

// ---------------------------------------------------------------------------
// Type step → font-size (rem).
// ---------------------------------------------------------------------------

export function stepToSize(step: number): string {
  const idx = Math.max(0, Math.min(step + 2, TOKENS.type.step.length - 1))
  return `${TOKENS.type.step[idx]!.s / 16}rem`
}

export function stepToLineHeight(step: number): number {
  const idx = Math.max(0, Math.min(step + 2, TOKENS.type.step.length - 1))
  return TOKENS.type.step[idx]!.l / TOKENS.type.step[idx]!.s
}

export function stepToWeight(step: number): number {
  const idx = Math.max(0, Math.min(step + 2, TOKENS.type.step.length - 1))
  return TOKENS.type.step[idx]!.w
}

// ---------------------------------------------------------------------------
// Spacing rank → gap value.
// ---------------------------------------------------------------------------

export function spaceToGap(rank: string): string {
  switch (rank) {
    case 'micro': return TOKENS.space.micro
    case 'inline': return TOKENS.space.inline
    case 'within': return TOKENS.space.withinGroup
    case 'groupPad': return TOKENS.space.groupPad
    case 'between': return TOKENS.space.betweenGroups
    case 'sections': return TOKENS.space.betweenSections
    case 'page': return TOKENS.space.page
    default: return TOKENS.space.betweenGroups
  }
}
