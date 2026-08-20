import { describe, it, expect } from 'vitest'
import { PLANS, canUpgradeTo } from '../src/lib/stores/billing.js'

describe('billing', () => {
  it('has four plans', () => {
    expect(Object.keys(PLANS).length).toBe(4)
  })

  it('managed plan is custom-priced', () => {
    expect(PLANS.managed.price).toBe(-1)
    expect(PLANS.managed.name).toBe('Managed')
  })

  it('free plan has price 0', () => {
    expect(PLANS.free.price).toBe(0)
    expect(PLANS.free.seatLimit).toBe(1)
  })

  it('pro plan is $29/seat', () => {
    expect(PLANS.pro.price).toBe(29)
    expect(PLANS.pro.seatLimit).toBe(-1)
  })

  it('business plan is $79/seat', () => {
    expect(PLANS.business.price).toBe(79)
    expect(PLANS.business.seatLimit).toBe(-1)
  })

  it('each plan has features', () => {
    for (const plan of Object.values(PLANS)) {
      expect(plan.features.length).toBeGreaterThan(0)
    }
  })

  it('canUpgradeTo respects seat limits', () => {
    expect(canUpgradeTo('free', 1)).toBe(true)
    expect(canUpgradeTo('free', 2)).toBe(false)
    expect(canUpgradeTo('pro', 100)).toBe(true)
    expect(canUpgradeTo('business', 1000)).toBe(true)
  })
})
