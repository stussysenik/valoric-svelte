// Org Store — the B2B tenant. Full CRUD for organizations, members, seats.
// Local-first: persists to localStorage. Replaces the legacy org.ts.

import { writable, derived, get, type Readable } from 'svelte/store'
import { OrgId as OrgIdCtor, MemberId as MemberIdCtor } from '../core/ids.js'
import type { OrgId, MemberId } from '../core/ids.js'

export type Role = 'owner' | 'admin' | 'editor' | 'viewer'

export interface OrgMember {
  id: MemberId
  email: string
  role: Role
  joinedAt: number
  name?: string
}

export interface Org {
  id: OrgId
  name: string
  slug: string
  domain: string
  members: OrgMember[]
  plan: 'free' | 'pro' | 'business' | 'managed'
  createdAt: number
  inviteCode?: string
}

const STORAGE_KEY = 'valoric-org-store'

function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function defaultOrg(): Org {
  return {
    id: OrgIdCtor(uid('org')),
    name: 'My Workspace',
    slug: 'my-workspace',
    domain: '',
    members: [
      { id: MemberIdCtor(uid('u')), email: 'you@company.com', role: 'owner', joinedAt: Date.now(), name: 'You' },
    ],
    plan: 'free',
    createdAt: Date.now(),
    inviteCode: uid('inv').slice(0, 8),
  }
}

function loadFromStorage(): Org | null {
  if (typeof localStorage === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Org
  } catch {
    return null
  }
}

function saveToStorage(org: Org): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(org))
  } catch { /* storage full */ }
}

// --- Core writable store ---
const initial = loadFromStorage() ?? defaultOrg()
const { subscribe, set, update } = writable<Org>(initial)

if (typeof localStorage !== 'undefined') {
  subscribe((org) => saveToStorage(org))
}

/** Members derived view. */
export const orgMembers: Readable<OrgMember[]> = derived({ subscribe }, ($o) => $o.members)

/** Current user is owner. */
export const isOwner: Readable<boolean> = derived({ subscribe }, ($o) => {
  const current = $o.members[0]
  return current?.role === 'owner'
})

/** Seat count derived. */
export const seatCount: Readable<number> = derived({ subscribe }, ($o) => $o.members.length)

/** Org store with full CRUD. */
export const orgStore = {
  subscribe,
  set,
  update,

  /** Create a brand new org (used in onboarding). */
  create: (name: string, email: string): Org => {
    const org: Org = {
      id: OrgIdCtor(uid('org')),
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      domain: '',
      members: [{ id: MemberIdCtor(uid('u')), email, role: 'owner', joinedAt: Date.now(), name: 'You' }],
      plan: 'free',
      createdAt: Date.now(),
      inviteCode: uid('inv').slice(0, 8),
    }
    set(org)
    return org
  },

  /** Update org settings. */
  updateSettings: (changes: Partial<Pick<Org, 'name' | 'slug' | 'domain' | 'plan'>>) =>
    update((org) => ({ ...org, ...changes })),

  /** Invite a member by email. Returns true if added, false if already exists. */
  inviteMember: (email: string, role: Role = 'editor'): boolean => {
    let added = false
    update((org) => {
      if (org.members.some((m) => m.email === email)) return org
      const member: OrgMember = { id: MemberIdCtor(uid('u')), email, role, joinedAt: Date.now() }
      added = true
      return { ...org, members: [...org.members, member] }
    })
    return added
  },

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

  /** Get a member by id. */
  getMember: (id: string): OrgMember | null => {
    const org = get({ subscribe })
    return org.members.find((m) => m.id === id) ?? null
  },

  /** Reset. */
  reset: () => set(defaultOrg()),
}

/** Role hierarchy for permission checks. */
export const ROLE_LEVELS: Record<Role, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
}

/** Check if a role can perform an action requiring minRole. */
export function canRole(role: Role, minRole: Role): boolean {
  return ROLE_LEVELS[role] >= ROLE_LEVELS[minRole]
}
