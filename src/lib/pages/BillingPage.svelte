<script lang="ts">
  import { billing, PLANS, monthlyCost, type Plan } from '$stores/billing.js'
  import { org } from '$lib/org.js'

  let selectedPlan = $state<Plan>($billing.plan)
  let seats = $state(Math.max($org.members.length, $billing.seats))

  const monthlyCost = $derived(billing.getMonthlyCost(selectedPlan, seats))
  const annualCost = $derived(billing.getAnnualCost(selectedPlan, seats))

  function handleUpgrade(plan: Plan) {
    selectedPlan = plan
    billing.upgrade(plan)
  }
</script>

<div class="billing">
  <div class="billing-header">
    <h1>Billing</h1>
    <p class="billing-sub">Manage your plan and seats. Current plan: <strong>{PLANS[$billing.plan].name}</strong>.</p>
  </div>

  <!-- Current usage -->
  <div class="usage-card">
    <div class="usage-stat">
      <span class="usage-value">{$org.members.length}</span>
      <span class="usage-label">Seats used</span>
    </div>
    <div class="usage-stat">
      <span class="usage-value">{seats}</span>
      <span class="usage-label">Seats allocated</span>
    </div>
    <div class="usage-stat">
      <span class="usage-value">${monthlyCost}/mo</span>
      <span class="usage-label">Monthly cost</span>
    </div>
  </div>

  <!-- Seat selector -->
  <div class="seat-control">
    <label for="seats">Seats</label>
    <input
      id="seats"
      type="number"
      min="1"
      max="1000"
      bind:value={seats}
      onchange={() => billing.setSeats(seats)}
    />
  </div>

  <!-- Plan grid -->
  <div class="plan-grid">
    {#each Object.values(PLANS) as plan}
      <div class="plan-card" class:active={$billing.plan === plan.id}>
        <div class="plan-header">
          <h3>{plan.name}</h3>
          <div class="plan-price">
            {#if plan.price === 0}
              <span class="price">Free</span>
            {:else if plan.price === -1}
              <span class="price">Custom</span>
            {:else}
              <span class="price">${plan.price}</span>
              <span class="period">/seat/mo</span>
            {/if}
          </div>
        </div>
        <ul class="plan-features">
          {#each plan.features as feat}
            <li>
              <span class="check">✓</span>
              {feat}
            </li>
          {/each}
        </ul>
        {#if plan.id === $billing.plan}
          <button class="plan-btn current" disabled>Current plan</button>
        {:else if plan.price === 0}
          <button class="plan-btn" onclick={() => billing.downgrade()}>Downgrade</button>
        {:else}
          <button class="plan-btn primary" onclick={() => handleUpgrade(plan.id)}>
            {plan.price > PLANS[$billing.plan].price ? 'Upgrade' : 'Downgrade'}
          </button>
        {/if}
      </div>
    {/each}
  </div>

  <!-- Cost summary -->
  {#if selectedPlan !== 'free'}
    <div class="cost-summary">
      <h3>Cost estimate</h3>
      <div class="cost-row">
        <span>Monthly ({seats} seats × ${PLANS[selectedPlan].price})</span>
        <span>${monthlyCost}</span>
      </div>
      <div class="cost-row">
        <span>Annual (2 months free)</span>
        <span>${annualCost}</span>
      </div>
    </div>
  {/if}
</div>

<style>
  .billing {
    padding: 2rem;
    max-width: 800px;
    margin: 0 auto;
  }

  h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.25rem;
  }

  .billing-sub {
    font-size: 0.875rem;
    color: #8C8C8C;
    margin: 0 0 2rem;
  }

  .usage-card {
    display: flex;
    gap: 2rem;
    padding: 1.25rem;
    background: #FFFFFF;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
    margin-bottom: 1.5rem;
  }

  .usage-stat {
    display: flex;
    flex-direction: column;
  }

  .usage-value {
    font-size: 1.25rem;
    font-weight: 600;
    color: #141414;
  }

  .usage-label {
    font-size: 0.75rem;
    color: #8C8C8C;
  }

  .seat-control {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-bottom: 1.5rem;
  }

  .seat-control label {
    font-size: 0.875rem;
    font-weight: 500;
    color: #575757;
  }

  .seat-control input {
    width: 80px;
    padding: 0.375rem 0.625rem;
    font-size: 0.875rem;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    outline: none;
  }

  .plan-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .plan-card {
    padding: 1.25rem;
    background: #FFFFFF;
    border: 2px solid #EBEBEB;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
  }

  .plan-card.active {
    border-color: #5C7CFF;
  }

  .plan-header {
    margin-bottom: 1rem;
  }

  .plan-header h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.5rem;
  }

  .plan-price {
    display: flex;
    align-items: baseline;
    gap: 0.25rem;
  }

  .price {
    font-size: 1.5rem;
    font-weight: 700;
    color: #141414;
  }

  .period {
    font-size: 0.75rem;
    color: #8C8C8C;
  }

  .plan-features {
    list-style: none;
    padding: 0;
    margin: 0 0 1.25rem;
    flex: 1;
  }

  .plan-features li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8125rem;
    color: #575757;
    margin-bottom: 0.375rem;
  }

  .check {
    color: #14AE5C;
    font-weight: 600;
  }

  .plan-btn {
    width: 100%;
    padding: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: #575757;
    background: #F5F5F5;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }

  .plan-btn.primary {
    color: #FFFFFF;
    background: #5C7CFF;
  }

  .plan-btn.primary:hover {
    background: #4A6AE8;
  }

  .plan-btn.current {
    color: #5C7CFF;
    background: #EDF5FF;
    cursor: default;
  }

  .cost-summary {
    padding: 1.25rem;
    background: #FFFFFF;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
  }

  .cost-summary h3 {
    font-size: 1rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 1rem;
  }

  .cost-row {
    display: flex;
    justify-content: space-between;
    font-size: 0.875rem;
    color: #575757;
    margin-bottom: 0.5rem;
  }
</style>
