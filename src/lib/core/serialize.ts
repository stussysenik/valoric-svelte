// Serialize — App → canonical JSON string. Deterministic: two equal Apps
// produce byte-identical strings. Faithful port of kernel/ir/Ser.hx.

import { serialize, type JsonValue } from './canonical.js'
import {
  type ActionData,
  type AField,
  type App,
  type Cell,
  type ChildEntry,
  type EdgeData,
  type Expr,
  type NodeKind,
  type Path,
  type Step,
  type Style,
  type Ty,
  type Val,
} from './ir.js'

export function serializeApp(app: App): string {
  return serialize(appToJson(app) as JsonValue)
}

export function appToJson(app: App): unknown {
  const m: Record<string, unknown> = {
    v: app.v,
    cells: app.cells.map(cellToJson),
    edges: app.edges.map(edgeToJson),
    root: nodeToJson(app.root),
  }
  if (app.clock !== undefined) m.clock = app.clock
  return m
}

function cellToJson(c: Cell): unknown {
  const m: Record<string, unknown> = { id: c.id, ty: tyToJson(c.ty) }
  if (c.init !== undefined) m.init = valToJson(c.init)
  if (c.from !== undefined) m.from = exprToJson(c.from)
  return m
}

function tyToJson(ty: Ty): unknown {
  switch (ty.t) {
    case 'TInt': return 'int'
    case 'TFloat': return 'float'
    case 'TStr': return 'str'
    case 'TBool': return 'bool'
    case 'TList': return { t: 'list', of: tyToJson(ty.of) }
    case 'TRec': {
      const fields = [...ty.fields].sort((a, b) => a.name.localeCompare(b.name))
      return { t: 'rec', fields: fields.map((f) => ({ name: f.name, ty: tyToJson(f.ty) })) }
    }
  }
}

function valToJson(v: Val): unknown {
  switch (v.t) {
    case 'VInt': return v.i
    case 'VFloat': return v.f
    case 'VStr': return v.s
    case 'VBool': return v.b
    case 'VList': return { t: 'list', of: tyToJson(v.of), items: v.items.map(valToJson) }
    case 'VRec': {
      const keys = Object.keys(v.fields).sort()
      const fields: Record<string, unknown> = {}
      for (const k of keys) fields[k] = valToJson(v.fields[k]!)
      return { t: 'rec', fields }
    }
  }
}

function exprToJson(e: Expr): unknown {
  switch (e.t) {
    case 'XLit': return { t: 'XLit', v: valToJson(e.v) }
    case 'XCell': return { t: 'XCell', c: e.c }
    case 'XField': return { t: 'XField', name: e.name }
    case 'XBin': return { t: 'XBin', op: e.op, l: exprToJson(e.l), r: exprToJson(e.r) }
    case 'XFn': return { t: 'XFn', f: e.f, of: exprToJson(e.of) }
  }
}

function styleToJson(s: Style): unknown {
  const m: Record<string, unknown> = {}
  if (s.align !== undefined) m.align = s.align
  if (s.bg !== undefined) m.bg = s.bg
  if (s.fg !== undefined) m.fg = s.fg
  if (s.border !== undefined) m.border = { w: s.border.w }
  if (s.family !== undefined) m.family = s.family
  if (s.measure !== undefined) m.measure = s.measure
  if (s.pad !== undefined) m.pad = s.pad
  if (s.radius !== undefined) m.radius = s.radius
  if (s.shadow !== undefined) m.shadow = s.shadow
  if (s.step !== undefined) m.step = s.step
  if (s.track !== undefined) m.track = s.track
  if (s.weight !== undefined) m.weight = s.weight
  return m
}

function nodeToJson(n: NodeKind): unknown {
  switch (n.t) {
    case 'NStack': {
      const m: Record<string, unknown> = { t: 'NStack', dir: n.dir, gap: n.gap, kids: n.kids.map(childToJson) }
      if (n.style !== undefined) m.style = styleToJson(n.style)
      return m
    }
    case 'NText': {
      const m: Record<string, unknown> = { t: 'NText', content: n.content }
      if (n.style !== undefined) m.style = styleToJson(n.style)
      return m
    }
    case 'NButton': {
      const m: Record<string, unknown> = { t: 'NButton', label: n.label, act: actionToJson(n.act) }
      if (n.style !== undefined) m.style = styleToJson(n.style)
      return m
    }
    case 'NInput': return { t: 'NInput', cell: n.cell, placeholder: n.placeholder }
    case 'NEach': return { t: 'NEach', src: n.src, kids: n.kids.map(childToJson) }
    case 'NImg': return { t: 'NImg', src: n.src, alt: n.alt }
    case 'NScreen': return { t: 'NScreen', title: n.title, kids: n.kids.map(childToJson) }
    case 'NGrid': {
      const m: Record<string, unknown> = { t: 'NGrid', cols: n.cols, gap: n.gap, kids: n.kids.map(childToJson) }
      if (n.style !== undefined) m.style = styleToJson(n.style)
      return m
    }
    case 'NCheckout': return { t: 'NCheckout', handler: n.handler }
    case 'NPath': return { t: 'NPath', degree: n.degree, from: exprToJson(n.from) }
    case 'NSurface': return { t: 'NSurface', degreeU: n.degreeU, degreeV: n.degreeV, knotsU: n.knotsU, knotsV: n.knotsV, from: exprToJson(n.from) }
  }
}

function childToJson(c: ChildEntry): unknown {
  return { id: c.id, pos: c.pos, k: nodeToJson(c.k) }
}

function edgeToJson(e: EdgeData): unknown {
  return { src: sourceToJson(e.src), dst: e.dst }
}

function sourceToJson(s: { t: 'SCell'; id: string } | { t: 'SField'; name: string }): string {
  switch (s.t) {
    case 'SCell': return s.id
    case 'SField': return `.${s.name}`
  }
}

function actionToJson(a: ActionData): unknown {
  switch (a.t) {
    case 'ASet': return { t: 'ASet', cell: a.cell, to: valToJson(a.to) }
    case 'AToggle': return { t: 'AToggle', path: pathToJson(a.path) }
    case 'AIncr': return { t: 'AIncr', cell: a.cell }
    case 'AAppend': return { t: 'AAppend', list: a.list, seq: a.seq, fields: a.fields.map(afieldToJson) }
    case 'ADrop': return { t: 'ADrop', list: a.list, key: exprToJson(a.key) }
    case 'APatch': return { t: 'APatch', path: pathToJson(a.path), to: valToJson(a.to) }
    case 'AMove': return { t: 'AMove', from: a.from, to: a.to, key: a.key, before: a.before }
  }
}

function pathToJson(p: Path): unknown {
  return { root: p.root, steps: p.steps.map(stepToJson) }
}

function stepToJson(s: Step): unknown {
  switch (s.t) {
    case 'PKey': return { t: 'PKey', k: s.k }
    case 'PField': return { t: 'PField', name: s.name }
    case 'PRow': return { t: 'PRow', key: s.key }
  }
}

function afieldToJson(f: AField): unknown {
  return { name: f.name, from: exprToJson(f.from) }
}
