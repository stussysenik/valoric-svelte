// Serialize — App → canonical JSON string. Deterministic: two equal Apps
// produce byte-identical strings. Faithful port of kernel/ir/Ser.hx.

import { serialize, type JsonValue } from './canonical.js'
import { type App, type Cell, type ChildEntry, type EdgeData, type NodeKind, type Ty, type Val } from './ir.js'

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
  if (app.fork !== undefined) m.fork = app.fork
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

function exprToJson(e: unknown): unknown {
  const ex = e as { t: string }
  switch (ex.t) {
    case 'XLit': return { t: 'XLit', v: valToJson((ex as unknown as { v: Val }).v) }
    case 'XCell': return { t: 'XCell', c: (ex as unknown as { c: string }).c }
    case 'XField': return { t: 'XField', name: (ex as unknown as { name: string }).name }
    case 'XBin': {
      const b = ex as unknown as { op: string; l: unknown; r: unknown }
      return { t: 'XBin', op: b.op, l: exprToJson(b.l), r: exprToJson(b.r) }
    }
    case 'XFn': {
      const f = ex as unknown as { f: string; of: unknown }
      return { t: 'XFn', f: f.f, of: exprToJson(f.of) }
    }
    default: return ex
  }
}

function nodeToJson(n: NodeKind): unknown {
  switch (n.t) {
    case 'NStack': return { t: 'NStack', dir: n.dir, gap: n.gap, kids: n.kids.map(childToJson) }
    case 'NText': return { t: 'NText', content: n.content }
    case 'NButton': return { t: 'NButton', label: n.label, act: actionToJson(n.act) }
    case 'NInput': return { t: 'NInput', cell: n.cell, placeholder: n.placeholder }
    case 'NEach': return { t: 'NEach', src: n.src, kids: n.kids.map(childToJson) }
    case 'NImg': return { t: 'NImg', src: n.src, alt: n.alt }
    case 'NScreen': return { t: 'NScreen', title: n.title, kids: n.kids.map(childToJson) }
    case 'NGrid': return { t: 'NGrid', cols: n.cols, gap: n.gap, kids: n.kids.map(childToJson) }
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

function sourceToJson(s: unknown): string {
  const src = s as { t: string }
  return src.t === 'SCell' ? (src as unknown as { id: string }).id : `.${(src as unknown as { name: string }).name}`
}

function actionToJson(a: unknown): unknown {
  const act = a as { t: string }
  switch (act.t) {
    case 'ASet': return { t: 'ASet', cell: (act as unknown as { cell: string }).cell, to: valToJson((act as unknown as { to: Val }).to) }
    case 'AToggle': return { t: 'AToggle' }
    case 'AIncr': return { t: 'AIncr', cell: (act as unknown as { cell: string }).cell }
    default: return act
  }
}
