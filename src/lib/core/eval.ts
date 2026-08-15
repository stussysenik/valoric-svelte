// Eval — expression evaluation and action application.
// Faithful port of kernel/eval/Eval.hx (simplified for v0.1).

import { type App, type Cell, type Expr, type Ty, type Val } from './ir.js'

export interface Rt {
  readonly app: App
  readonly cells: Record<string, Val>
  readonly cellTy: Record<string, Ty>
}

export function init(app: App): Rt {
  const cells: Record<string, Val> = {}
  const cellTy: Record<string, Ty> = {}

  for (const c of app.cells) {
    cellTy[c.id] = c.ty
    cells[c.id] = c.init ?? zero(c.ty)
  }

  return { app, cells, cellTy }
}

function zero(ty: Ty): Val {
  switch (ty.t) {
    case 'TInt': return { t: 'VInt', i: 0 }
    case 'TFloat': return { t: 'VFloat', f: 0 }
    case 'TStr': return { t: 'VStr', s: '' }
    case 'TBool': return { t: 'VBool', b: false }
    case 'TList': return { t: 'VList', of: ty.of, items: [] }
    case 'TRec': return { t: 'VRec', fields: {} }
  }
}

export function evalExpr(e: Expr, rt: Rt): Val {
  switch (e.t) {
    case 'XLit': return e.v
    case 'XCell': return rt.cells[e.c] ?? zero(rt.cellTy[e.c]!)
    case 'XField': return { t: 'VStr', s: '' } // requires context
    case 'XBin': {
      const l = evalExpr(e.l, rt)
      const r = evalExpr(e.r, rt)
      if (l.t === 'VInt' && r.t === 'VInt') {
        return evalBin(e.op, l.i, r.i)
      }
      if (l.t === 'VFloat' && r.t === 'VFloat') {
        return evalBinFloat(e.op, l.f, r.f)
      }
      // Mixed int/float: promote to float
      if ((l.t === 'VInt' || l.t === 'VFloat') && (r.t === 'VInt' || r.t === 'VFloat')) {
        const lf = l.t === 'VFloat' ? l.f : l.i
        const rf = r.t === 'VFloat' ? r.f : r.i
        return evalBinFloat(e.op, lf, rf)
      }
      if (l.t === 'VStr' && r.t === 'VStr' && e.op === 'bAdd') {
        return { t: 'VStr', s: l.s + r.s }
      }
      return { t: 'VStr', s: '' }
    }
    case 'XFn': {
      const arg = evalExpr(e.of, rt)
      return evalFn(e.f, arg, rt)
    }
  }
}

function evalBin(op: string, l: number, r: number): Val {
  switch (op) {
    case 'bAdd': return { t: 'VInt', i: l + r }
    case 'bSub': return { t: 'VInt', i: l - r }
    case 'bMul': return { t: 'VInt', i: l * r }
    case 'bDiv': return { t: 'VInt', i: r !== 0 ? Math.floor(l / r) : 0 }
    case 'bMod': return { t: 'VInt', i: r !== 0 ? l % r : 0 }
    default: return { t: 'VInt', i: 0 }
  }
}

function evalBinFloat(op: string, l: number, r: number): Val {
  switch (op) {
    case 'bAdd': return { t: 'VFloat', f: l + r }
    case 'bSub': return { t: 'VFloat', f: l - r }
    case 'bMul': return { t: 'VFloat', f: l * r }
    case 'bDiv': return { t: 'VFloat', f: r !== 0 ? l / r : 0 }
    case 'bMod': return { t: 'VFloat', f: r !== 0 ? l % r : 0 }
    default: return { t: 'VFloat', f: 0 }
  }
}

function evalFn(f: Expr extends { t: 'XFn'; f: infer F } ? F : never, arg: Val, _rt: Rt): Val {
  switch (f.t) {
    case 'FIdStr':
    case 'FShowBool':
    case 'FReadInt':
    case 'FShowInt': return arg
    case 'FUpper': return arg.t === 'VStr' ? { t: 'VStr', s: arg.s.toUpperCase() } : arg
    case 'FCount': return arg.t === 'VList' ? { t: 'VInt', i: arg.items.length } : { t: 'VInt', i: 0 }
    default: return arg
  }
}

export function tyOf(v: Val): Ty {
  switch (v.t) {
    case 'VInt': return { t: 'TInt' }
    case 'VFloat': return { t: 'TFloat' }
    case 'VStr': return { t: 'TStr' }
    case 'VBool': return { t: 'TBool' }
    case 'VList': return { t: 'TList', of: v.of }
    case 'VRec': return { t: 'TRec', fields: [] }
  }
}
