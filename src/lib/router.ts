// Hash-based router — no dependency, Svelte 5 runes.
// Routes: #/ (home -> default view), #/landing, #/pricing, #/dashboard, #/editor, #/billing, #/settings

import { writable, derived, type Readable } from 'svelte/store'
import { homeScreen, type HomeScreen } from './stores/view-system.js'

export type Route = 'landing' | 'pricing' | 'dashboard' | 'editor' | 'billing' | 'settings'

export interface RouteDef {
  id: Route
  path: string
  label: string
  icon: string
  public: boolean
}

export const ROUTES: RouteDef[] = [
  { id: 'landing', path: '/landing', label: 'Home', icon: '⌂', public: true },
  { id: 'pricing', path: '/pricing', label: 'Pricing', icon: '$', public: true },
  { id: 'dashboard', path: '/dashboard', label: 'Projects', icon: '▦', public: false },
  { id: 'editor', path: '/editor', label: 'Editor', icon: '✎', public: false },
  { id: 'billing', path: '/billing', label: 'Billing', icon: '◫', public: false },
  { id: 'settings', path: '/settings', label: 'Settings', icon: '⚙', public: false },
]

export const sidebarRoutes = ROUTES.filter((r) => !r.public)

export function hashToRoute(hash: string, home: HomeScreen = 'landing'): Route {
  const path = hash.replace(/^#/, '') || '/'
  if (path === '/' || path === '') {
    return home
  }
  const match = ROUTES.find((r) => r.path === path)
  return match ? match.id : home
}

function createRouter() {
  const hash = writable(typeof window !== 'undefined' ? window.location.hash : '')

  const current = derived(
    [hash, homeScreen],
    ([$h, $home]) => hashToRoute($h, $home)
  )

  if (typeof window !== 'undefined') {
    window.addEventListener('hashchange', () => {
      hash.set(window.location.hash)
    })
  }

  return {
    current,
    navigate: (route: Route) => {
      const def = ROUTES.find((r) => r.id === route)
      if (typeof window !== 'undefined') {
        window.location.hash = def ? def.path : '/'
      }
    },
  }
}

export const router = createRouter()

/** Derived store for the current route — use $currentRoute in templates. */
export const currentRoute: Readable<Route> = router.current
