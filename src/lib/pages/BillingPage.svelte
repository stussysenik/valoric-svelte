<script lang="ts">
  import { router } from '$lib/router.js'

  const plans = [
    { name: 'Pro', price: 29, seats: 5, current: false },
    { name: 'Business', price: 79, seats: 12, current: true },
    { name: 'Managed', price: 0, seats: 0, current: false }
  ]

  const invoices = [
    { date: '2026-08-01', amount: 948, status: 'paid' },
    { date: '2026-07-01', amount: 948, status: 'paid' },
    { date: '2026-06-01', amount: 711, status: 'paid' }
  ]
</script>

<div class="pa4 pa5-l mw8 center">
  <h1 class="f2 fw7 mb1">Billing</h1>
  <p class="ink-70 f5 mb4">Manage your subscription and seats.</p>

  <!-- Current plan -->
  <div class="bg-white br2 pa3 ba b--blue-60 mb4">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="f5 fw6 mb1">Business Plan</h2>
        <p class="ink-50 f6">$79/seat/mo · 12 seats · $948/mo total</p>
      </div>
      <span class="bg-blue-10 blue-60 pa1 br2 f7 fw6">CURRENT</span>
    </div>
  </div>

  <!-- Plan grid -->
  <h2 class="f5 fw6 mb3">All plans</h2>
  <div class="flex flex-wrap mb5">
    {#each plans as plan}
      <div class="w-100 w-50-m w-33-l pa2">
        <div
          class="bg-white br2 pa3 h-100"
          class:ba={plan.current}
          class:b--blue-60={plan.current}
          class:b--paper-30={!plan.current}
        >
          <h3 class="f5 fw6 mb1">{plan.name}</h3>
          {#if plan.price > 0}
            <p class="f3 fw7 mb2">${plan.price}<span class="f6 ink-50">/seat/mo</span></p>
          {:else}
            <p class="f3 fw7 mb2">Custom</p>
          {/if}
          {#if plan.seats > 0}
            <p class="ink-50 f6">{plan.seats} seats</p>
          {/if}
        </div>
      </div>
    {/each}
  </div>

  <!-- Invoices -->
  <h2 class="f5 fw6 mb3">Recent invoices</h2>
  <div class="bg-white br2 ba b--paper-30 overflow-hidden">
    <table class="w-100 f6 collapse">
      <thead>
        <tr class="bg-paper-20">
          <th class="tl pa2">Date</th>
          <th class="tl pa2">Amount</th>
          <th class="tl pa2">Status</th>
        </tr>
      </thead>
      <tbody>
        {#each invoices as inv}
          <tr class="bt b--paper-30">
            <td class="pa2">{inv.date}</td>
            <td class="pa2">${inv.amount}</td>
            <td class="pa2">
              <span class="bg-green-10 green-60 pa1 br2 f7 fw6">PAID</span>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</div>
