<script lang="ts">
  import { assetGraph, currentOrgGuaranteed as orgStore, orgMembers } from '$lib/stores/asset-graph.js'
  import type { Plan } from '$lib/core/asset-graph.js'
  import { pushToast } from '$lib/stores/ui-store.js'

  const plans: { id: Plan; name: string; price: number; period: string; features: string[] }[] = [
    { id: 'free' as const, name: 'Free', price: 0, period: 'forever', features: ['1 project', '3 nodes max', 'HTML export', 'Community support'] },
    { id: 'pro' as const, name: 'Pro', price: 29, period: '/seat/mo', features: ['Unlimited projects', 'AI prompt panel', 'Svelte + HTML export', 'Version history', 'Email support'] },
    { id: 'business' as const, name: 'Business', price: 79, period: '/seat/mo', features: ['Real-time multiplayer', 'Approval workflow', 'Shared libraries', 'Audit log', 'Priority support'] },
    { id: 'managed' as const, name: 'Managed', price: -1, period: 'Custom', features: ['VPC deployment', 'SCIM/SAML SSO', 'Dedicated instance', 'SLA', 'Custom emit targets'] },
  ]

  let currentPlan = $derived($orgStore.plan)
  let seats = $derived($orgMembers.length)

  function monthlyCost(planId: string, seatCount: number): number {
    const p = plans.find((pl) => pl.id === planId)
    if (!p || p.price <= 0) return 0
    return p.price * seatCount
  }

  function upgrade(planId: Plan) {
    if (planId === 'managed') {
      pushToast('Contact sales@valoric.dev for Managed hosting', 'info')
      return
    }
    const orgId = $orgStore.id
    const actor = $orgStore.members[0]?.id ?? ('' as any)
    try {
      assetGraph.upgradePlan(orgId, planId, actor)
      pushToast(`Upgraded to ${plans.find(p => p.id === planId)?.name}`, 'success')
    } catch {
      pushToast('Plan change not allowed', 'error')
    }
  }

  const invoices = [
    { date: '2026-08-01', amount: monthlyCost('business', 12), status: 'paid' },
    { date: '2026-07-01', amount: monthlyCost('business', 12), status: 'paid' },
    { date: '2026-06-01', amount: monthlyCost('business', 9), status: 'paid' },
  ]
</script>

<div class="pa4 l:pa5 mw8 center">
  <h1 class="f2 l:f1 fw7 mb1">Billing</h1>
  <p class="ink-70 f5 mb4 lh-copy">Manage your plan, seats, and invoices.</p>

  <!-- Current plan summary -->
  <div class="bg-white br2 pa3 ba b--blue-60 mb4 shadow-2">
    <div class="flex items-center justify-between flex-wrap gap2">
      <div>
        <h2 class="f5 fw6 mb1">{plans.find(p => p.id === currentPlan)?.name} Plan</h2>
        <p class="ink-50 f6">
          {#if currentPlan === 'free'}
            Free forever · 1 seat
          {:else if currentPlan === 'managed'}
            Custom enterprise plan
          {:else}
            ${monthlyCost(currentPlan, seats)}/mo · {seats} seats
          {/if}
        </p>
      </div>
      <span class="bg-blue-10 blue-60 ph3 pv1 br2 f7 fw6 uppercase tracked">Current</span>
    </div>
  </div>

  <!-- All plans -->
  <h2 class="f5 fw6 mb3">Plans</h2>
  <div class="flex flex-wrap gap3 mb5">
    {#each plans as plan}
      <div class="w-100 m:w-50 l:w-25 flex-1">
        <div class="bg-white br2 pa3 h-100 flex flex-column shadow-1 transition-all"
          class:ba={plan.id === currentPlan}
          class:b--blue-60={plan.id === currentPlan}
          class:b--paper-30={plan.id !== currentPlan}
        >
          <h3 class="f5 fw6 mb1">{plan.name}</h3>
          <div class="mb2">
            {#if plan.price >= 0}
              <span class="f2 l:f1 fw7">${plan.price}</span>
              <span class="ink-50 f6">{plan.period}</span>
            {:else}
              <span class="f2 l:f1 fw7">Custom</span>
            {/if}
          </div>
          <ul class="list pl0 flex-1 mb3">
            {#each plan.features as f}
              <li class="f7 mb1 ink-70 lh-copy">✓ {f}</li>
            {/each}
          </ul>
          {#if plan.id === currentPlan}
            <button class="w-100 pa2 br2 bn f6 bg-paper-20 ink-50 disabled-o-50" disabled>Current plan</button>
          {:else}
            <button
              class="w-100 pa2 br2 bn f6 pointer transition-all"
              class:bg-blue-60={plan.id !== 'managed'}
              class:white={plan.id !== 'managed'}
              class:hover-bg-blue-70={plan.id !== 'managed'}
              class:bg-paper-20={plan.id === 'managed'}
              class:hover-bg-paper-30={plan.id === 'managed'}
              onclick={() => upgrade(plan.id)}
            >
              {plan.id === 'managed' ? 'Contact sales' : 'Upgrade'}
            </button>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  <!-- Seat calculator -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4 shadow-1">
    <h3 class="f5 fw6 mb2">Seat calculator</h3>
    <p class="ink-50 f7 mb2">Current team: {seats} member{seats !== 1 ? 's' : ''}</p>
    {#if currentPlan !== 'free' && currentPlan !== 'managed'}
      <div class="flex items-center gap3 flex-wrap">
        <span class="f3 l:f2 fw7">${monthlyCost(currentPlan, seats)}</span>
        <span class="ink-50 f6">/month ({seats} × ${plans.find(p => p.id === currentPlan)?.price})</span>
      </div>
    {:else if currentPlan === 'free'}
      <p class="ink-50 f6 lh-copy">Free plan includes 1 seat. Upgrade to Pro for unlimited seats.</p>
    {/if}
  </div>

  <!-- Invoices -->
  <h2 class="f5 fw6 mb3">Invoices</h2>
  <div class="bg-white br2 ba b--paper-30 overflow-hidden shadow-1">
    <div class="overflow-x-auto">
      <table class="w-100 f6 collapse">
        <thead>
          <tr class="bg-paper-20">
            <th class="tl pa2 f7">Date</th>
            <th class="tl pa2 f7">Amount</th>
            <th class="tl pa2 f7">Status</th>
          </tr>
        </thead>
        <tbody>
          {#each invoices as inv}
            <tr class="bt b--paper-30">
              <td class="pa2">{inv.date}</td>
              <td class="pa2">${inv.amount}</td>
              <td class="pa2">
                <span class="bg-green-10 green-70 ph2 pv1 br1 f7 fw6 uppercase">{inv.status}</span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>
</div>
