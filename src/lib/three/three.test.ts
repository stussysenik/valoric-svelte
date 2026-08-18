// Three.js emit target tests — prove the pipeline works.

import { describe, it, expect } from 'vitest'
import { emitScene } from '$lib/three/emit.js'
import { emptyScene, defaultCamera, defaultLight } from '$lib/three/scene.js'
import type { App } from '$core/ir.js'
import { NodeId as NodeIdCtor, KnotVector } from '$core/ids.js'

describe('emitScene', () => {
  it('produces a valid SceneGraph with default camera and light', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: { t: 'NScreen', title: 'Test', kids: [] },
    }
    const scene = emitScene(app, null)
    expect(scene.cameras.length).toBe(1)
    expect(scene.lights.length).toBe(1)
    expect(scene.materials.length).toBe(1)
  })

  it('emits a mesh for NSurface nodes', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NScreen',
        title: 'Test',
        kids: [{
          id: NodeIdCtor('surf1'),
          pos: 'a',
          k: {
            t: 'NSurface',
            degreeU: 2,
            degreeV: 2,
            knotsU: KnotVector([0, 0, 0, 1, 1, 1]),
            knotsV: KnotVector([0, 0, 0, 1, 1, 1]),
            from: { t: 'XLit', v: { t: 'VStr', s: '' } },
          },
        }],
      },
    }
    const scene = emitScene(app, null)
    expect(scene.meshes.length).toBe(1)
    expect(scene.meshes[0]!.geometry.positions.length).toBeGreaterThan(0)
    expect(scene.meshes[0]!.geometry.indices.length).toBeGreaterThan(0)
  })

  it('emits a mesh for NPath nodes', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NScreen',
        title: 'Test',
        kids: [{
          id: NodeIdCtor('path1'),
          pos: 'a',
          k: {
            t: 'NPath',
            degree: 3,
            from: { t: 'XLit', v: { t: 'VStr', s: '' } },
          },
        }],
      },
    }
    const scene = emitScene(app, null)
    expect(scene.meshes.length).toBe(1)
    expect(scene.meshes[0]!.geometry.positions.length).toBeGreaterThan(0)
  })

  it('is deterministic (reproducibility)', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NScreen',
        title: 'Test',
        kids: [{
          id: NodeIdCtor('surf1'),
          pos: 'a',
          k: {
            t: 'NSurface',
            degreeU: 2,
            degreeV: 2,
            knotsU: KnotVector([0, 0, 0, 1, 1, 1]),
            knotsV: KnotVector([0, 0, 0, 1, 1, 1]),
            from: { t: 'XLit', v: { t: 'VStr', s: '' } },
          },
        }],
      },
    }
    const a = emitScene(app, null)
    const b = emitScene(app, null)
    expect(a.meshes[0]!.geometry.positions).toEqual(b.meshes[0]!.geometry.positions)
    expect(a.meshes[0]!.geometry.indices).toEqual(b.meshes[0]!.geometry.indices)
  })

  it('handles empty scenes', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: { t: 'NScreen', title: 'Empty', kids: [] },
    }
    const scene = emitScene(app, null)
    expect(scene.meshes.length).toBe(0)
  })

  it('recurses into container nodes', () => {
    const app: App = {
      v: 1,
      cells: [],
      edges: [],
      root: {
        t: 'NStack',
        dir: 'dv',
        gap: 'between',
        kids: [
          {
            id: NodeIdCtor('surf1'),
            pos: 'a',
            k: {
              t: 'NSurface',
              degreeU: 2,
              degreeV: 2,
              knotsU: KnotVector([0, 0, 0, 1, 1, 1]),
              knotsV: KnotVector([0, 0, 0, 1, 1, 1]),
              from: { t: 'XLit', v: { t: 'VStr', s: '' } },
            },
          },
          {
            id: NodeIdCtor('path1'),
            pos: 'b',
            k: {
              t: 'NPath',
              degree: 3,
              from: { t: 'XLit', v: { t: 'VStr', s: '' } },
            },
          },
        ],
      },
    }
    const scene = emitScene(app, null)
    expect(scene.meshes.length).toBe(2)
  })
})
