// Theme — mutable design tokens that cascade downstream.
// Single source of truth for colors, fonts, spacing.
// Change a token → every node that references it updates automatically.

import { writable } from 'svelte/store'

export interface Theme {
  colors: {
    ink: string
    paper: string
    accent: string
    muted: string
  }
  fonts: {
    heading: string
    body: string
  }
  radius: string
}

export const defaultTheme: Theme = {
  colors: {
    ink: '#141414',
    paper: '#FFFFFF',
    accent: '#0D82F5',
    muted: '#8C8C8C',
  },
  fonts: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
  },
  radius: '6px',
}

const STORAGE_KEY = 'valoric-theme'

function loadTheme(): Theme {
  if (typeof localStorage === 'undefined') return defaultTheme
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultTheme
    return { ...defaultTheme, ...JSON.parse(raw) }
  } catch {
    return defaultTheme
  }
}

function createThemeStore() {
  const initial = loadTheme()
  const { subscribe, set, update } = writable<Theme>(initial)

  if (typeof localStorage !== 'undefined') {
    subscribe((t) => localStorage.setItem(STORAGE_KEY, JSON.stringify(t)))
  }

  return {
    subscribe,
    set,
    update,
    setColor: (key: keyof Theme['colors'], value: string) =>
      update((t) => ({ ...t, colors: { ...t.colors, [key]: value } })),
    setFont: (key: keyof Theme['fonts'], value: string) =>
      update((t) => ({ ...t, fonts: { ...t.fonts, [key]: value } })),
    reset: () => set(defaultTheme),
  }
}

export const theme = createThemeStore()
