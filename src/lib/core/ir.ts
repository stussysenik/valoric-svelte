// IR — the closed algebra. Every enum here is either a fixed set of words
// or a discriminated union whose cases carry a payload. The cases are closed:
// a document cannot name a kind the compiler does not know, and a switch that
// forgets a case fails to compile. That exhaustiveness IS the kernel.
//
// Core formula: state = fold(ledger). An App is immutable data; a runtime
// folds expression evaluation over it. No object holds hidden state.
//
// Faithful port of kernel/ir/Ir.hx and valoric-flutter/lib/src/ir/ir.dart.

import { type NodeId, type CellId, type KnotVector } from './ids.js'

// Re-export for backward compatibility
export type { NodeId, CellId, KnotVector }

// ---------------------------------------------------------------------------
// Closed word enums (string literal unions).
// ---------------------------------------------------------------------------

export type Dir = 'dh' | 'dv'
export type Cols = 'c2' | 'c3' | 'c4' | 'c6'

/** names ARE the ds tokens.json space ranks. */
export type SpaceRank = 'micro' | 'inline' | 'within' | 'groupPad' | 'between' | 'sections' | 'page'

export type Ord = 'up' | 'down'

export type Bin = 'bAdd' | 'bSub' | 'bMul' | 'bDiv' | 'bMod'

export type Slot = 'sText' | 'sLabel'

export type Gate = 'G1Shape' | 'G2Graph'

// ---------------------------------------------------------------------------
// Payload-carrying unions (discriminated by `t`).
// ---------------------------------------------------------------------------

export type Ty =
  | { t: 'TInt' }
  | { t: 'TFloat' }
  | { t: 'TStr' }
  | { t: 'TBool' }
  | { t: 'TList'; of: Ty }
  | { t: 'TRec'; fields: Field[] }

export interface Field {
  readonly name: string
  readonly ty: Ty
}

/**
 * One place in a value, addressed by identity. There is no positional step —
 * a position is not an identity, so an address cannot survive a reorder if it
 * is allowed to name one. PRow is identity, not position: it names the item
 * the press came from, and is bound to that item's key before resolution.
 */
export type Step =
  | { t: 'PKey'; k: string }
  | { t: 'PField'; name: string }
  | { t: 'PRow'; key: string }

export type Expr =
  | { t: 'XLit'; v: Val }
  | { t: 'XCell'; c: CellId }
  | { t: 'XField'; name: string }
  | { t: 'XBin'; op: Bin; l: Expr; r: Expr }
  | { t: 'XFn'; f: Fn; of: Expr }

export interface Pred {
  readonly field: string
  readonly to: Expr
}

export type Fn =
  | { t: 'FIdStr' }
  | { t: 'FUpper' }
  | { t: 'FShowInt' }
  | { t: 'FShowBool' }
  | { t: 'FReadInt' }
  | { t: 'FCount' }
  | { t: 'FProject'; field: string }
  | { t: 'FSort'; field: string; dir: Ord }
  | { t: 'FFilter'; pred: Pred }

/** payload carries its own type: a mismatched Val is unrepresentable. */
export type Val =
  | { t: 'VInt'; i: number }
  | { t: 'VFloat'; f: number }
  | { t: 'VStr'; s: string }
  | { t: 'VBool'; b: boolean }
  | { t: 'VList'; of: Ty; items: Val[] }
  | { t: 'VRec'; fields: Record<string, Val> }

export interface Path {
  readonly root: CellId
  readonly steps: Step[]
}

export type Source =
  | { t: 'SCell'; id: CellId }
  | { t: 'SField'; name: string }

export interface AField {
  readonly name: string
  readonly from: Expr
}

export type ActionData =
  | { t: 'ASet'; cell: CellId; to: Val }
  | { t: 'AToggle'; path: Path }
  | { t: 'AIncr'; cell: CellId }
  | { t: 'AAppend'; list: CellId; seq: CellId; fields: AField[] }
  | { t: 'ADrop'; list: CellId; key: Expr }
  | { t: 'APatch'; path: Path; to: Val }
  | { t: 'AMove'; from: CellId; to: CellId; key: string; before: string | null }

/**
 * What a node is, as one parameter over a closed nine-word domain. The kind
 * says how a node behaves; the role says what part it plays, which is what a
 * target reads to answer a semantic element instead of a bare div. RNone is
 * the default.
 */
export type Role =
  | 'RHead'
  | 'RSub'
  | 'RBody'
  | 'RNote'
  | 'RNav'
  | 'RItem'
  | 'RMedia'
  | 'RVal'
  | 'RNone'

// ---------------------------------------------------------------------------
// Style seat — closed token sets. Optional on a node; omit any field rather
// than guessing. Every value here is one the parser accepts — the emit layer
// maps these semantic tokens to CSS. No raw hex, no invented names.
// ---------------------------------------------------------------------------

export type StyleAlign = 'start' | 'center' | 'end' | 'stretch'

export type StyleColor =
  | 'ink-subtle' | 'ink-soft' | 'ink-mid' | 'ink-bold' | 'ink-heavy'
  | 'paper-soft' | 'paper-mid' | 'paper-deep'
  | 'blue-soft' | 'blue-mid' | 'blue-deep'
  | 'amber-soft' | 'amber-mid' | 'amber-deep'
  | 'green-soft' | 'green-mid' | 'green-deep'
  | 'red-soft' | 'red-mid' | 'red-deep'

export type StyleBorderWidth = 'hair' | 'thin' | 'thick'

export type StyleFamily = 'sans' | 'serif' | 'mono'

export type StyleMeasure = 'tight' | 'snug' | 'comfy' | 'open' | 'wide'

export type StyleRadius = 's' | 'm' | 'l' | 'full'

export type StyleShadow = 'soft' | 'mid' | 'deep' | 'hard'

export type StyleStep = 'm2' | 'm1' | '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7'

export type StyleTrack = 'tight' | 'snug' | 'normal' | 'loose'

export type StyleWeight = 'thin' | 'light' | 'regular' | 'medium' | 'bold' | 'heavy'

export interface StyleBorder {
  readonly w: StyleBorderWidth
}

export interface Style {
  readonly align?: StyleAlign
  readonly bg?: StyleColor
  readonly fg?: StyleColor
  readonly border?: StyleBorder
  readonly family?: StyleFamily
  readonly measure?: StyleMeasure
  readonly pad?: StyleMeasure
  readonly radius?: StyleRadius
  readonly shadow?: StyleShadow
  readonly step?: StyleStep
  readonly track?: StyleTrack
  readonly weight?: StyleWeight
}

/** Mutable builder form of Style — used by the parser to accumulate tokens. */
export type MutableStyle = {
  -readonly [K in keyof Style]?: Style[K]
}

export interface ChildEntry {
  readonly id: NodeId
  readonly pos: string
  readonly k: NodeKind
}

export type NodeKind =
  | { t: 'NStack'; dir: Dir; gap: SpaceRank; kids: ChildEntry[]; style?: Style }
  | { t: 'NText'; content: string; style?: Style }
  | { t: 'NButton'; label: string; act: ActionData; style?: Style }
  | { t: 'NInput'; cell: CellId; placeholder: string }
  | { t: 'NEach'; src: CellId; kids: ChildEntry[] }
  | { t: 'NImg'; src: string; alt: string }
  | { t: 'NScreen'; title: string; kids: ChildEntry[] }
  | { t: 'NGrid'; cols: Cols; gap: SpaceRank; kids: ChildEntry[]; style?: Style }
  | { t: 'NCheckout'; handler: string }
  | { t: 'NPath'; degree: number; from: Expr }
  | { t: 'NSurface'; degreeU: number; degreeV: number; knotsU: KnotVector; knotsV: KnotVector; from: Expr }

export interface Cell {
  readonly id: CellId
  readonly ty: Ty
  readonly init?: Val
  readonly from?: Expr
}

export interface EdgeData {
  readonly src: Source
  readonly dst: string
}

export interface App {
  readonly v: number
  readonly cells: Cell[]
  readonly edges: EdgeData[]
  readonly root: NodeKind
  readonly clock?: string
}

// ---------------------------------------------------------------------------
// Exhaustiveness helpers — compile-time checked switches.
// ---------------------------------------------------------------------------

export function tyName(ty: Ty): string {
  switch (ty.t) {
    case 'TInt': return 'int'
    case 'TFloat': return 'float'
    case 'TStr': return 'str'
    case 'TBool': return 'bool'
    case 'TList': return 'list'
    case 'TRec': return 'rec'
  }
}

export function binName(op: Bin): string {
  switch (op) {
    case 'bAdd': return '+'
    case 'bSub': return '-'
    case 'bMul': return '*'
    case 'bDiv': return '/'
    case 'bMod': return '%'
  }
}

export function slotName(s: Slot): string {
  switch (s) {
    case 'sText': return 'text'
    case 'sLabel': return 'label'
  }
}

export function roleName(r: Role): string {
  switch (r) {
    case 'RHead': return 'head'
    case 'RSub': return 'sub'
    case 'RBody': return 'body'
    case 'RNote': return 'note'
    case 'RNav': return 'nav'
    case 'RItem': return 'item'
    case 'RMedia': return 'media'
    case 'RVal': return 'val'
    case 'RNone': return 'none'
  }
}

export function kindName(k: NodeKind): string {
  switch (k.t) {
    case 'NStack': return 'stack'
    case 'NText': return 'text'
    case 'NButton': return 'button'
    case 'NInput': return 'input'
    case 'NEach': return 'each'
    case 'NImg': return 'img'
    case 'NScreen': return 'screen'
    case 'NGrid': return 'grid'
    case 'NCheckout': return 'checkout'
    case 'NPath': return 'path'
    case 'NSurface': return 'surface'
  }
}

export function sourceName(s: Source): string {
  switch (s.t) {
    case 'SCell': return s.id
    case 'SField': return `.${s.name}`
  }
}
