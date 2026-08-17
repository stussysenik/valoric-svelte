// Organization store — the B2B tenant.
// An org has members (seats), projects, and a hosting domain.
// This is the unit that bills against.

import { writable, derived } from 'svelte/store'

export type Role = 'owner' | 'admin' | 'editor' | 'viewer'

export interface Member {
  id: string
  email: string
  role: Role
  joinedAt: string
}

export interface Org {
  id: string
  name: string
  domain: string
  members: Member[]
  plan: 'free' | 'pro' | 'business'
  createdAt: string
}

const STORAGE_KEY = 'valoric-org'

function defaultOrg(): Org {
  return {
    id: 'org-1',
    name: 'Acme Corp',
    domain: 'acme.example.com',
    members: [
      { id: 'u1', email: 'owner@acme.com', role: 'owner', joinedAt: '2025-01-15' },
      { id: 'u2', email: 'designer@acme.com', role: 'editor', joinedAt: '2025-02-01' },
    ],
    plan: 'free',
    createdAt: '2025-01-15',
  }
}

function loadFromStorage(): Org {
  if (typeof localStorage === 'undefined') return defaultOrg()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultOrg()
    return JSON.parse(raw) as Org
  } catch {
    return defaultOrg()
  }
}

function saveToStorage(org: Org): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(org))
  } catch {
    // storage full
  }
}

function createOrgStore() {
  const store = writable<Org>(loadFromStorage())
  const { subscribe, set, update } = store

  if (typeof localStorage !== 'undefined') {
    subscribe((org) => saveToStorage(org))
  }

  return {
    subscribe,
    set,
    update,
    store,
    /** Invite a member by email. Returns true if added, false if already exists. */
    inviteMember: (email: string, role: Role = 'editor') =>
      update((org) => {
        if (org.members.some((m) => m.email === email)) return org
        const member: Member = {
          id: `u${Date.now()}`,
          email,
          role,
          joinedAt: new Date().toISOString().slice(0, 10),
        }
        return { ...org, members: [...org.members, member] }
      }),
    /** Remove a member by id. */
    removeMember: (id: string) =>
      update((org) => ({
        ...org,
        members: org.members.filter((m) => m.id !== id),
      })),
    /** Change a member's role. */
    setRole: (id: string, role: Role) =>
      update((org) => ({
        ...org,
        members: org.members.map((m) => (m.id === id ? { ...m, role } : m)),
      })),
    /** Update org settings. */
    updateSettings: (changes: Partial<Pick<Org, 'name' | 'domain' | 'plan'>>) =>
      update((org) => ({ ...org, ...changes })),
    /** Seat count (used for billing). */
    seatCount: derived(store, ($org) => $org.members.length),
  }
}

export const org = createOrgStore()

/** Role hierarchy for permission checks. */
export const ROLE_LEVELS: Record<Role, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
}

/** Check if a role can perform an action requiring `minRole`. */
export function canRole(role: Role, minRole: Role): boolean {
  return ROLE_LEVELS[role] >= ROLE_LEVELS[minRole]
}
