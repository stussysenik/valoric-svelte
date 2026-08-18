// Parse — Gate 1 (shape) validation. Reads canonical JSON into an App.
// Faithful port of kernel/ir/Parse.hx (Gate 1 only — Gate 2 deferred).

import { parse as parseJson, type JsonValue } from './canonical.js'
import { fail, ok, type Result } from './refusal.js'
import {
  type App,
  type ActionData,
  type Cell,
  type ChildEntry,
  type EdgeData,
  type Expr,
  type Fn,
  type NodeKind,
  type Source,
  type Ty,
  type Val,
} from './ir.js'
import {
  NodeId,
  CellId,
  KnotVector,
} from './ids.js'

const ID_RE = /^[a-z][a-z0-9-]{0,63}$/
const DIRS = ['dh', 'dv'] as const
const COLS = ['c2', 'c3', 'c4', 'c6'] as const
const BINS = ['bAdd', 'bSub', 'bMul', 'bDiv', 'bMod'] as const

export function parseApp(bytes: string): Result<App> {
  let doc: JsonValue
  try {
    doc = parseJson(bytes)
  } catch {
    return fail('G1Shape', '$', 'malformed canonical document')
  }
  return readApp(doc)
}

function readApp(v: JsonValue): Result<App> {
  const o = readObject(v, '$')
  if (!o.ok) return o

  const cells = readArray(req(o.value, 'cells', '$'), 'cells', readCell)
  if (!cells.ok) return cells

  const edges = readArray(req(o.value, 'edges', '$'), 'edges', readEdge)
  if (!edges.ok) return edges

  const cellTy = new Map<string, Ty>()
  for (const c of cells.value) cellTy.set(c.id, c.ty)

  const root = readNode(req(o.value, 'root', '$'), 'root', cellTy)
  if (!root.ok) return root

  const version = readInt(req(o.value, 'v', '$'), 'v')
  if (!version.ok) return version

  return ok({ v: version.value, cells: cells.value, edges: edges.value, root: root.value })
}

function readCell(v: JsonValue, path: string): Result<Cell> {
  const o = readObject(v, path)
  if (!o.ok) return o

  const id = readId(req(o.value, 'id', path), `${path}.id`)
  if (!id.ok) return id

  const ty = readTy(req(o.value, 'ty', path), `${path}.ty`)
  if (!ty.ok) return ty

  const cell: { id: CellId; ty: Ty; init?: Val; from?: Expr } = { id: CellId(id.value), ty: ty.value }

  if (o.value.init !== undefined) {
    const init = readVal(o.value.init, `${path}.init`, ty.value)
    if (!init.ok) return init
    cell.init = init.value
  }

  return ok(cell as Cell)
}

function readEdge(v: JsonValue, path: string): Result<EdgeData> {
  const o = readObject(v, path)
  if (!o.ok) return o
  const src = readSource(req(o.value, 'src', path), `${path}.src`)
  if (!src.ok) return src
  const dst = readString(req(o.value, 'dst', path), `${path}.dst`)
  if (!dst.ok) return dst
  return ok({ src: src.value, dst: dst.value })
}

function readSource(v: JsonValue, path: string): Result<Source> {
  const s = readString(v, path)
  if (!s.ok) return s
  if (s.value.startsWith('.')) return ok({ t: 'SField' as const, name: s.value.slice(1) })
  if (ID_RE.test(s.value)) return ok({ t: 'SCell' as const, id: CellId(s.value) })
  return fail('G1Shape', path, `invalid source: "${s.value}"`)
}

function readTy(v: JsonValue, path: string): Result<Ty> {
  if (typeof v === 'string') {
    switch (v) {
      case 'int': return okAs<Ty>({ t: 'TInt' })
      case 'float': return okAs<Ty>({ t: 'TFloat' })
      case 'str': return okAs<Ty>({ t: 'TStr' })
      case 'bool': return okAs<Ty>({ t: 'TBool' })
      default: return fail('G1Shape', path, `unknown type: "${v}"`)
    }
  }
  const o = readObject(v, path)
  if (!o.ok) return o
  const t = req(o.value, 't', path)
  if (t === 'list') {
    const ofR = readTy(req(o.value, 'of', path), `${path}.of`)
    if (!ofR.ok) return ofR
    return okAs<Ty>({ t: 'TList', of: ofR.value })
  }
  if (t === 'rec') {
    const fields = readArray(req(o.value, 'fields', path), `${path}.fields`, (f: JsonValue, fp: string) => {
      const fo = readObject(f, fp)
      if (!fo.ok) return fo as never
      const name = readString(req(fo.value, 'name', fp), `${fp}.name`)
      if (!name.ok) return name
      const tyR = readTy(req(fo.value, 'ty', fp), `${fp}.ty`)
      if (!tyR.ok) return tyR
      return ok({ name: name.value, ty: tyR.value })
    })
    if (!fields.ok) return fields
    return okAs<Ty>({ t: 'TRec', fields: fields.value })
  }
  return fail('G1Shape', path, `unknown type: "${String(t)}"`)
}

function readVal(v: JsonValue, path: string, ty: Ty): Result<Val> {
  switch (ty.t) {
    case 'TInt': {
      const r = readInt(v, path)
      return r.ok ? ok({ t: 'VInt', i: r.value }) : r
    }
    case 'TFloat': {
      const r = readFloat(v, path)
      return r.ok ? ok({ t: 'VFloat', f: r.value }) : r
    }
    case 'TStr': {
      const r = readString(v, path)
      return r.ok ? ok({ t: 'VStr', s: r.value }) : r
    }
    case 'TBool': {
      const r = readBool(v, path)
      return r.ok ? ok({ t: 'VBool', b: r.value }) : r
    }
    case 'TList': {
      // Raw array form.
      if (Array.isArray(v)) {
        const items: Val[] = []
        for (let i = 0; i < v.length; i++) {
          const ir = readVal(v[i]!, `${path}[${i}]`, ty.of)
          if (!ir.ok) return ir
          items.push(ir.value)
        }
        return okAs<Val>({ t: 'VList', of: ty.of, items })
      }
      // Wrapped self-describing form { t:'list', of, items }.
      const o = readObject(v, path)
      if (!o.ok) return o
      if (req(o.value, 't', path) === 'list') {
        const ofR = readTy(req(o.value, 'of', path), `${path}.of`)
        if (!ofR.ok) return ofR
        const itemsR = readArray(req(o.value, 'items', path), `${path}.items`, (it: JsonValue, ip: string) => readVal(it, ip, ofR.value))
        if (!itemsR.ok) return itemsR
        return okAs<Val>({ t: 'VList', of: ofR.value, items: itemsR.value })
      }
      return fail('G1Shape', path, 'expected list init')
    }
    case 'TRec': {
      const o = readObject(v, path)
      if (!o.ok) return o
      // Raw form { name: val } or wrapped self-describing { t:'rec', fields:{ name: val } }.
      const wrapped = req(o.value, 't', path) === 'rec'
      const fieldMap = wrapped ? readObject(req(o.value, 'fields', path), `${path}.fields`) : ok(o)
      if (!fieldMap.ok) return fieldMap
      const fieldObj: Record<string, JsonValue> = fieldMap.value
      const fields: Record<string, Val> = {}
      for (const f of ty.fields) {
        const fv = fieldObj[f.name]
        if (fv === undefined) return fail('G1Shape', `${path}.${f.name}`, `missing field`)
        const vr = readVal(fv, `${path}.${f.name}`, f.ty)
        if (!vr.ok) return vr
        fields[f.name] = vr.value
      }
      return okAs<Val>({ t: 'VRec', fields })
    }
  }
}

function readExpr(v: JsonValue, path: string): Result<Expr> {
  const o = readObject(v, path)
  if (!o.ok) return o
  const t = req(o.value, 't', path)
  switch (t) {
    case 'XLit': {
      const valR = readLitVal(req(o.value, 'v', path), `${path}.v`)
      if (!valR.ok) return valR
      return okAs<Expr>({ t: 'XLit', v: valR.value })
    }
    case 'XCell': {
      const c = readId(req(o.value, 'c', path), `${path}.c`)
      if (!c.ok) return c
      return ok({ t: 'XCell' as const, c: CellId(c.value) })
    }
    case 'XField': {
      const name = readString(req(o.value, 'name', path), `${path}.name`)
      if (!name.ok) return name
      return ok({ t: 'XField' as const, name: name.value })
    }
    case 'XBin': {
      const op = readEnum(req(o.value, 'op', path), BINS, `${path}.op`)
      if (!op.ok) return op
      const lR = readExpr(req(o.value, 'l', path), `${path}.l`)
      if (!lR.ok) return lR
      const rR = readExpr(req(o.value, 'r', path), `${path}.r`)
      if (!rR.ok) return rR
      return ok({ t: 'XBin' as const, op: op.value, l: lR.value, r: rR.value })
    }
    case 'XFn': {
      const fR = readFn(req(o.value, 'f', path), `${path}.f`)
      if (!fR.ok) return fR
      const ofR = readExpr(req(o.value, 'of', path), `${path}.of`)
      if (!ofR.ok) return ofR
      return ok({ t: 'XFn' as const, f: fR.value, of: ofR.value })
    }
    default:
      return fail('G1Shape', path, `unknown expr type: "${String(t)}"`)
  }
}

function readLitVal(v: JsonValue, path: string): Result<Val> {
  if (typeof v === 'number' && Number.isInteger(v)) return okAs<Val>({ t: 'VInt', i: v })
  if (typeof v === 'string') return okAs<Val>({ t: 'VStr', s: v })
  if (typeof v === 'boolean') return okAs<Val>({ t: 'VBool', b: v })
  if (Array.isArray(v)) {
    const items: Val[] = []
    for (let i = 0; i < v.length; i++) {
      const ir = readLitVal(v[i]!, `${path}[${i}]`)
      if (!ir.ok) return ir
      items.push(ir.value)
    }
    return okAs<Val>({ t: 'VList', of: { t: 'TStr' }, items })
  }
  const o = readObject(v, path)
  if (!o.ok) return o
  const t = req(o.value, 't', path)
  if (t === 'list') {
    // typed list literal
    return okAs<Val>({ t: 'VList', of: { t: 'TStr' }, items: [] })
  }
  if (t === 'rec') {
    return okAs<Val>({ t: 'VRec', fields: {} })
  }
  return fail('G1Shape', path, `invalid literal value`)
}

function readFn(v: JsonValue, path: string): Result<Fn> {
  if (typeof v === 'string') {
    switch (v) {
      case 'FIdStr': return okAs<Fn>({ t: 'FIdStr' })
      case 'FUpper': return okAs<Fn>({ t: 'FUpper' })
      case 'FShowInt': return okAs<Fn>({ t: 'FShowInt' })
      case 'FShowBool': return okAs<Fn>({ t: 'FShowBool' })
      case 'FReadInt': return okAs<Fn>({ t: 'FReadInt' })
      case 'FCount': return okAs<Fn>({ t: 'FCount' })
      default: return fail('G1Shape', path, `unknown fn: "${v}"`)
    }
  }
  const o = readObject(v, path)
  if (!o.ok) return o
  const t = req(o.value, 't', path)
  switch (t) {
    case 'FProject': {
      const field = readString(req(o.value, 'field', path), `${path}.field`)
      if (!field.ok) return field
      return okAs<Fn>({ t: 'FProject', field: field.value })
    }
    case 'FSort': {
      const field = readString(req(o.value, 'field', path), `${path}.field`)
      if (!field.ok) return field
      const dir = req(o.value, 'dir', path) === 'down' ? 'down' : 'up'
      return okAs<Fn>({ t: 'FSort', field: field.value, dir })
    }
    case 'FFilter': {
      return okAs<Fn>({ t: 'FFilter', pred: { field: '', to: { t: 'XLit', v: { t: 'VBool', b: true } } } })
    }
    default:
      return fail('G1Shape', path, `unknown fn type: "${String(t)}"`)
  }
}

function readAction(v: JsonValue, path: string): Result<ActionData> {
  const o = readObject(v, path)
  if (!o.ok) return o
  const t = req(o.value, 't', path)
  switch (t) {
    case 'ASet': {
      const cell = readId(req(o.value, 'cell', path), `${path}.cell`)
      if (!cell.ok) return cell
      const to = readLitVal(req(o.value, 'to', path), `${path}.to`)
      if (!to.ok) return to
      return ok({ t: 'ASet' as const, cell: CellId(cell.value), to: to.value })
    }
    case 'AToggle':
      return ok({ t: 'AToggle' as const, path: { root: CellId('root'), steps: [] } })
    case 'AIncr': {
      const cell = readId(req(o.value, 'cell', path), `${path}.cell`)
      if (!cell.ok) return cell
      return ok({ t: 'AIncr' as const, cell: CellId(cell.value) })
    }
    case 'AAppend': {
      const list = readId(req(o.value, 'list', path), `${path}.list`)
      if (!list.ok) return list
      const seq = readId(req(o.value, 'seq', path), `${path}.seq`)
      if (!seq.ok) return seq
      return ok({ t: 'AAppend' as const, list: CellId(list.value), seq: CellId(seq.value), fields: [] })
    }
    case 'ADrop': {
      const list = readId(req(o.value, 'list', path), `${path}.list`)
      if (!list.ok) return list
      return ok({ t: 'ADrop' as const, list: CellId(list.value), key: { t: 'XLit' as const, v: { t: 'VStr' as const, s: '' } } })
    }
    default:
      return fail('G1Shape', path, `unknown action type: "${String(t)}"`)
  }
}

function readNode(v: JsonValue, path: string, cellTy: Map<string, Ty>): Result<NodeKind> {
  const o = readObject(v, path)
  if (!o.ok) return o
  const t = req(o.value, 't', path)
  switch (t) {
    case 'NStack': {
      const dir = readEnum(req(o.value, 'dir', path), DIRS, `${path}.dir`)
      if (!dir.ok) return dir
      const gap = readString(req(o.value, 'gap', path), `${path}.gap`)
      if (!gap.ok) return gap
      const kids = readArray(req(o.value, 'kids', path), `${path}.kids`, (k, kp) => readChildEntry(k, kp, cellTy))
      if (!kids.ok) return kids
      return okAs<NodeKind>({ t: 'NStack', dir: dir.value, gap: gap.value as never, kids: kids.value })
    }
    case 'NText': {
      const content = readString(req(o.value, 'content', path), `${path}.content`)
      if (!content.ok) return content
      return okAs<NodeKind>({ t: 'NText', content: content.value })
    }
    case 'NButton': {
      const label = readString(req(o.value, 'label', path), `${path}.label`)
      if (!label.ok) return label
      const act = readAction(req(o.value, 'act', path), `${path}.act`)
      if (!act.ok) return act
      return okAs<NodeKind>({ t: 'NButton', label: label.value, act: act.value })
    }
    case 'NInput': {
      const cell = readId(req(o.value, 'cell', path), `${path}.cell`)
      if (!cell.ok) return cell
      const placeholder = readString(req(o.value, 'placeholder', path), `${path}.placeholder`)
      if (!placeholder.ok) return placeholder
      return ok({ t: 'NInput' as const, cell: CellId(cell.value), placeholder: placeholder.value })
    }
    case 'NEach': {
      const src = readId(req(o.value, 'src', path), `${path}.src`)
      if (!src.ok) return src
      const kids = readArray(req(o.value, 'kids', path), `${path}.kids`, (k, kp) => readChildEntry(k, kp, cellTy))
      if (!kids.ok) return kids
      return ok({ t: 'NEach' as const, src: CellId(src.value), kids: kids.value })
    }
    case 'NImg': {
      const src = readString(req(o.value, 'src', path), `${path}.src`)
      if (!src.ok) return src
      const alt = readString(req(o.value, 'alt', path), `${path}.alt`)
      if (!alt.ok) return alt
      return okAs<NodeKind>({ t: 'NImg', src: src.value, alt: alt.value })
    }
    case 'NScreen': {
      const title = readString(req(o.value, 'title', path), `${path}.title`)
      if (!title.ok) return title
      const kids = readArray(req(o.value, 'kids', path), `${path}.kids`, (k, kp) => readChildEntry(k, kp, cellTy))
      if (!kids.ok) return kids
      return okAs<NodeKind>({ t: 'NScreen', title: title.value, kids: kids.value })
    }
    case 'NGrid': {
      const cols = readEnum(req(o.value, 'cols', path), COLS, `${path}.cols`)
      if (!cols.ok) return cols
      const gap = readString(req(o.value, 'gap', path), `${path}.gap`)
      if (!gap.ok) return gap
      const kids = readArray(req(o.value, 'kids', path), `${path}.kids`, (k, kp) => readChildEntry(k, kp, cellTy))
      if (!kids.ok) return kids
      return okAs<NodeKind>({ t: 'NGrid', cols: cols.value, gap: gap.value as never, kids: kids.value })
    }
    case 'NCheckout': {
      const handler = readString(req(o.value, 'handler', path), `${path}.handler`)
      if (!handler.ok) return handler
      return okAs<NodeKind>({ t: 'NCheckout', handler: handler.value })
    }
    case 'NPath': {
      const degree = readInt(req(o.value, 'degree', path), `${path}.degree`)
      if (!degree.ok) return degree
      const from = readExpr(req(o.value, 'from', path), `${path}.from`)
      if (!from.ok) return from
      return okAs<NodeKind>({ t: 'NPath', degree: degree.value, from: from.value })
    }
    case 'NSurface': {
      const degreeU = readInt(req(o.value, 'degreeU', path), `${path}.degreeU`)
      if (!degreeU.ok) return degreeU
      const degreeV = readInt(req(o.value, 'degreeV', path), `${path}.degreeV`)
      if (!degreeV.ok) return degreeV
      const knotsU = readArray(req(o.value, 'knotsU', path), `${path}.knotsU`, (item, itemPath) => readFloat(item, itemPath))
      if (!knotsU.ok) return knotsU
      const knotsV = readArray(req(o.value, 'knotsV', path), `${path}.knotsV`, (item, itemPath) => readFloat(item, itemPath))
      if (!knotsV.ok) return knotsV
      const from = readExpr(req(o.value, 'from', path), `${path}.from`)
      if (!from.ok) return from
      return ok({ t: 'NSurface' as const, degreeU: degreeU.value, degreeV: degreeV.value, knotsU: KnotVector(knotsU.value), knotsV: KnotVector(knotsV.value), from: from.value })
    }
    default:
      return fail('G1Shape', path, `unknown node kind: "${String(t)}"`)
  }
}

function readChildEntry(v: JsonValue, path: string, cellTy: Map<string, Ty>): Result<ChildEntry> {
  const o = readObject(v, path)
  if (!o.ok) return o
  const id = readId(req(o.value, 'id', path), `${path}.id`)
  if (!id.ok) return id
  const pos = readString(req(o.value, 'pos', path), `${path}.pos`)
  if (!pos.ok) return pos
  const k = readNode(req(o.value, 'k', path), `${path}.k`, cellTy)
  if (!k.ok) return k
  return ok({ id: NodeId(id.value), pos: pos.value, k: k.value })
}

// ---------------------------------------------------------------------------
// Primitive readers.
// ---------------------------------------------------------------------------

function readObject(v: JsonValue, path: string): Result<Record<string, JsonValue>> {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) {
    return fail('G1Shape', path, 'expected object')
  }
  return ok(v as Record<string, JsonValue>)
}

function readString(v: JsonValue, path: string): Result<string> {
  if (typeof v !== 'string') return fail('G1Shape', path, `expected string, got ${typeof v}`)
  return ok(v)
}

function readFloat(v: JsonValue, path: string): Result<number> {
  if (typeof v !== 'number') return fail('G1Shape', path, `expected number, got ${typeof v}`)
  return ok(v)
}

function readInt(v: JsonValue, path: string): Result<number> {
  if (typeof v !== 'number' || !Number.isInteger(v)) {
    return fail('G1Shape', path, `expected integer, got ${typeof v}`)
  }
  return ok(v)
}

function readBool(v: JsonValue, path: string): Result<boolean> {
  if (typeof v !== 'boolean') return fail('G1Shape', path, `expected boolean, got ${typeof v}`)
  return ok(v)
}

function readId(v: JsonValue, path: string): Result<string> {
  const s = readString(v, path)
  if (!s.ok) return s
  if (!ID_RE.test(s.value)) return fail('G1Shape', path, `invalid id: "${s.value}"`)
  return s
}

function readEnum<T extends readonly string[]>(v: JsonValue, values: T, path: string): Result<T[number]> {
  const s = readString(v, path)
  if (!s.ok) return s
  if (!values.includes(s.value)) return fail('G1Shape', path, `expected [${values.join(', ')}], got "${s.value}"`)
  return ok(s.value as T[number])
}

function readArray<T>(v: JsonValue, path: string, read: (item: JsonValue, path: string) => Result<T>): Result<T[]> {
  if (!Array.isArray(v)) return fail('G1Shape', path, 'expected array')
  const items: T[] = []
  for (let i = 0; i < v.length; i++) {
    const r = read(v[i]!, `${path}[${i}]`)
    if (!r.ok) return r
    items.push(r.value)
  }
  return ok(items)
}

// Access an object property with non-null assertion. The downstream reader
// validates the value — this just narrows `JsonValue | undefined` to `JsonValue`.
function req(obj: Record<string, JsonValue>, key: string, _path: string): JsonValue {
  return obj[key]!
}

// Type assertion helper for discriminated unions. TypeScript's generic
// inference widens literal types in object literals, so we assert explicitly.
function okAs<T>(value: unknown): Result<T> {
  return ok(value as T)
}
