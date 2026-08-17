import { describe, it, expect, beforeEach } from 'vitest'
import { get } from 'svelte/store'
import {
  homeScreen,
  editorMode,
  setHomeScreen,
  setEditorMode,
  getNextRoute,
  getPrevRoute,
  VIEW_STEPS,
  STACK_COMPARISONS,
} from '../src/lib/stores/view-system.js'
import { hashToRoute } from '../src/lib/router.js'
import { emitSvelteSource } from '../src/lib/core/emit-svelte.js'
import { landingTemplate } from '../src/lib/templates/landing.js'
import { counterTemplate } from '../src/lib/templates/counter.js'

describe('Order of View System & Home Screen Definition', () => {
  beforeEach(() => {
    setHomeScreen('landing')
    setEditorMode('visual')
  })

  it('allows defining the home screen as editor, landing, or dashboard', () => {
    expect(get(homeScreen)).toBe('landing')

    setHomeScreen('editor')
    expect(get(homeScreen)).toBe('editor')

    setHomeScreen('dashboard')
    expect(get(homeScreen)).toBe('dashboard')
  })

  it('resolves empty or root hash to the defined home screen', () => {
    expect(hashToRoute('', 'landing')).toBe('landing')
    expect(hashToRoute('#/', 'landing')).toBe('landing')

    expect(hashToRoute('', 'editor')).toBe('editor')
    expect(hashToRoute('#/', 'editor')).toBe('editor')
    expect(hashToRoute('#/', 'dashboard')).toBe('dashboard')
  })

  it('resolves explicit hashes regardless of home screen setting', () => {
    expect(hashToRoute('#/editor', 'landing')).toBe('editor')
    expect(hashToRoute('#/landing', 'editor')).toBe('landing')
    expect(hashToRoute('#/pricing', 'editor')).toBe('pricing')
    expect(hashToRoute('#/billing', 'editor')).toBe('billing')
    expect(hashToRoute('#/settings', 'editor')).toBe('settings')
  })

  it('advances through view pipeline order sequentially in both directions', () => {
    expect(VIEW_STEPS.length).toBe(6)

    const first = VIEW_STEPS[0]?.route ?? 'landing'
    const next = getNextRoute(first)
    expect(next).toBe('editor')

    const afterNext = getNextRoute(next)
    expect(afterNext).toBe('dashboard')

    const prev = getPrevRoute('editor')
    expect(prev).toBe('landing')

    // Wrapping
    const end = VIEW_STEPS[VIEW_STEPS.length - 1]?.route ?? 'settings'
    expect(getNextRoute(end)).toBe('landing')
    expect(getPrevRoute('landing')).toBe('settings')
  })

  it('manages editor view modes (visual, graph, svelte, html, ir)', () => {
    expect(get(editorMode)).toBe('visual')

    setEditorMode('graph')
    expect(get(editorMode)).toBe('graph')

    setEditorMode('svelte')
    expect(get(editorMode)).toBe('svelte')

    setEditorMode('html')
    expect(get(editorMode)).toBe('html')

    setEditorMode('ir')
    expect(get(editorMode)).toBe('ir')
  })

  it('provides legacy jQuery vs free microkernel comparison specs', () => {
    expect(STACK_COMPARISONS.length).toBeGreaterThanOrEqual(4)
    const runtimeComp = STACK_COMPARISONS.find((c) => c.dimension === 'Runtime Overhead')
    expect(runtimeComp).toBeDefined()
    expect(runtimeComp?.valoric).toContain('0 kB')
    expect(runtimeComp?.legacyJquery).toContain('jQuery')
  })

  it('emits clean declarative Svelte 5 source code without jQuery', () => {
    const landing = landingTemplate()
    const svelteCode = emitSvelteSource(landing.root)

    expect(svelteCode).toContain('<script lang="ts">')
    expect(svelteCode).toContain('Zero jQuery')
    expect(svelteCode).toContain('valoric-screen')
    expect(svelteCode).not.toContain('$(')
    expect(svelteCode).not.toContain('jquery')

    const counter = counterTemplate()
    const counterSvelte = emitSvelteSource(counter.root)
    expect(counterSvelte).toContain('valoric-btn')
  })
})
