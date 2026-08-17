// View System store — manages the order of view pipeline, home screen preference, and kernel metrics.
// Local-first: persists home screen definition to localStorage.

import { writable, get } from 'svelte/store'
import type { Route } from '$lib/router.js'

export type HomeScreen = 'editor' | 'landing' | 'dashboard'
export type EditorViewMode = 'visual' | 'graph' | 'svelte' | 'html' | 'ir'

export interface ViewStep {
  route: Route
  label: string
  icon: string
  description: string
  category: 'core' | 'workspace' | 'business'
}

export const VIEW_STEPS: ViewStep[] = [
  { route: 'landing', label: 'Landing & Pitch', icon: '⌂', description: 'Product overview & free kernel pitch', category: 'core' },
  { route: 'editor', label: 'Open Editor', icon: '✎', description: 'Visual canvas, node graph & code emit', category: 'core' },
  { route: 'dashboard', label: 'Projects & Hub', icon: '▦', description: 'Asset graph & project management', category: 'workspace' },
  { route: 'pricing', label: 'Pricing & Plans', icon: '$', description: 'B2B seat tiers ($0, $29, $79)', category: 'business' },
  { route: 'billing', label: 'Billing & Seats', icon: '◫', description: 'Stripe subscription & team capacity', category: 'business' },
  { route: 'settings', label: 'Settings & Prefs', icon: '⚙', description: 'Workspace & view configuration', category: 'workspace' },
]

const HOME_STORAGE_KEY = 'valoric_home_screen'

function getInitialHome(): HomeScreen {
  if (typeof localStorage === 'undefined') return 'landing'
  const saved = localStorage.getItem(HOME_STORAGE_KEY)
  if (saved === 'editor' || saved === 'landing' || saved === 'dashboard') {
    return saved
  }
  return 'landing'
}

export const homeScreen = writable<HomeScreen>(getInitialHome())
export const editorMode = writable<EditorViewMode>('visual')
export const viewOrder = writable<Route[]>(VIEW_STEPS.map((s) => s.route))

if (typeof localStorage !== 'undefined') {
  homeScreen.subscribe((val) => {
    try {
      localStorage.setItem(HOME_STORAGE_KEY, val)
    } catch {
      // storage full/disabled
    }
  })
}

export function setHomeScreen(screen: HomeScreen): void {
  homeScreen.set(screen)
}

export function setEditorMode(mode: EditorViewMode): void {
  editorMode.set(mode)
}

export function getNextRoute(current: Route): Route {
  const order = get(viewOrder)
  const idx = order.indexOf(current)
  if (idx === -1 || idx === order.length - 1) return order[0] ?? 'landing'
  return order[idx + 1] ?? 'landing'
}

export function getPrevRoute(current: Route): Route {
  const order = get(viewOrder)
  const idx = order.indexOf(current)
  if (idx <= 0) return order[order.length - 1] ?? 'landing'
  return order[idx - 1] ?? 'landing'
}

export const viewSystem = {
  homeScreen,
  editorMode,
  viewOrder,
  setHomeScreen,
  setEditorMode,
  getNextRoute,
  getPrevRoute,
}

/** Comparison spec: Valoric Free Kernel vs Legacy Imperative/jQuery Stacks */
export interface StackComparison {
  dimension: string
  valoric: string
  legacyJquery: string
}

export const STACK_COMPARISONS: StackComparison[] = [
  {
    dimension: 'Architecture',
    valoric: 'Pure reactive IR fold (state = fold(events))',
    legacyJquery: 'Brittle imperative DOM mutations & callbacks',
  },
  {
    dimension: 'Runtime Overhead',
    valoric: '0 kB external runtime (Pure Svelte / semantic HTML)',
    legacyJquery: '88+ kB jQuery library + plugin sprawl',
  },
  {
    dimension: 'Multiplayer & Sync',
    valoric: 'Local-first CRDT ledger with offline convergence',
    legacyJquery: 'Server round-trip locks or no real-time sync',
  },
  {
    dimension: 'Code Ownership',
    valoric: 'Generates clean, typed Svelte 5 & standards-compliant HTML',
    legacyJquery: 'Tangled spaghetti scripts inside template files',
  },
  {
    dimension: 'Execution Latency',
    valoric: '< 0.2ms microkernel fold in browser memory',
    legacyJquery: 'Slow DOM query sweeps ($(".class").each(...))',
  },
]
