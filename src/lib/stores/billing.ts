// Billing store — seat-based pricing for B2B tiers.
// MicroConf principles: charge from day one, anchor high.
// Prices are per-seat/month. Managed is custom (contact sales).

import { writable, derived } from 'svelte/store'
import { currentOrgGuaranteed, orgMembers } from './asset-graph.js'
import type { Plan } from '../core/asset-graph.js'

export interface PlanInfo {
  id: Plan
  name: string
  price: number // per seat/month, 0 = free, -1 = custom
  seatLimit: number // max seats, -1 = unlimited
  features: string[]
}

export const PLANS: Record<Plan, PlanInfo> = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    seatLimit: 1,
    features: ['1 project', 'Single user', 'Public hosting', 'Community support'],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 29,
    seatLimit: -1,
    features: ['Unlimited projects', 'Team libraries', 'Private projects', 'Version history', 'Email support'],
  },
  business: {
    id: 'business',
    name: 'Business',
    price: 79,
    seatLimit: -1,
    features: ['Everything in Pro', 'Approval workflow', 'Shared libraries', 'Audit log', 'Priority support'],
  },
  managed: {
    id: 'managed',
    name: 'Managed',
    price: -1,
    seatLimit: -1,
    features: ['VPC deployment', 'SCIM/SAML SSO', 'Dedicated instance', 'SLA', 'Custom emit targets'],
  },
}

const STORAGE_KEY = 'valoric-billing'

interface BillingState {
  plan: Plan
  seats: number
}

function loadState(): BillingState {
  if (typeof localStorage === 'undefined') return { plan: 'free', seats: 1 }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { plan: 'free', seats: 1 }
    return JSON.parse(raw) as BillingState
  } catch {
    return { plan: 'free', seats: 1 }
  }
}

function saveState(state: BillingState): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // storage full
  }
}

function createBillingStore() {
  const initial = loadState()
  const { subscribe, set, update } = writable<BillingState>(initial)

  if (typeof localStorage !== 'undefined') {
    subscribe((s) => saveState(s))
  }

  return {
    subscribe,
    /** Calculate monthly cost based on plan and seat count. */
    getMonthlyCost: (plan: Plan, seats: number): number => {
      const info = PLANS[plan]
      if (info.price <= 0) return 0
      return info.price * seats
    },
    /** Get annual cost (2 months free). */
    getAnnualCost: (plan: Plan, seats: number): number => {
      const info = PLANS[plan]
      if (info.price <= 0) return 0
      return info.price * seats * 10
    },
    /** Upgrade to a plan. */
    upgrade: (plan: Plan) => update((s) => ({ ...s, plan })),
    /** Set seat count (must be >= current members). */
    setSeats: (seats: number) => update((s) => ({ ...s, seats: Math.max(1, seats) })),
    /** Reset to free. */
    downgrade: () => update((s) => ({ ...s, plan: 'free' as Plan })),
    reset: () => set({ plan: 'free', seats: 1 }),
  }
}

export const billing = createBillingStore()

/** Current monthly cost (derived from the current org's plan + members). */
export const monthlyCost = derived([currentOrgGuaranteed, orgMembers], ([$org, $members]) => {
  return PLANS[$org.plan].price * Math.max($members.length, $org.seats)
})

/** Can the org upgrade to this plan? (delegates to the plan state machine). */
export function canUpgradeTo(target: Plan, currentSeats: number): boolean {
  const info = PLANS[target]
  if (info.seatLimit === -1) return true
  return currentSeats <= info.seatLimit
}
