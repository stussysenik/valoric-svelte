<script lang="ts">
  import { router } from '$lib/router.js'

  const tiers = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      desc: 'The try. One project, single user, public-cloud hosting.',
      features: ['1 project', 'Single user', 'Public hosting', 'Community support'],
      cta: 'Get started',
      highlight: false,
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/seat/mo',
      desc: 'The individual pro. Unlimited projects, team libraries, private mode.',
      features: ['Unlimited projects', 'Team libraries', 'Private projects', 'Version history', 'Email support'],
      cta: 'Start Pro',
      highlight: false,
    },
    {
      name: 'Business',
      price: '$79',
      period: '/seat/mo',
      desc: 'The team. Approval workflow, shared libraries, audit log.',
      features: ['Everything in Pro', 'Approval workflow', 'Shared component libraries', 'Audit log', 'Priority support'],
      cta: 'Start Business',
      highlight: true,
    },
    {
      name: 'Managed',
      price: 'Custom',
      period: '$1k+/mo',
      desc: 'Self-hosted / VPC deploy, SCIM/SAML SSO, SLA, white-glove onboarding.',
      features: ['Self-hosted / VPC', 'SCIM/SAML SSO', 'Dedicated instance', 'SLA', 'Custom emit targets'],
      cta: 'Contact sales',
      highlight: false,
    },
  ]
</script>

<div class="pricing">
  <div class="pricing-header">
    <h1>Simple, transparent pricing</h1>
    <p>Free to try. Pro is live on day one. No "we'll monetize later."</p>
  </div>

  <div class="tier-grid">
    {#each tiers as tier}
      <div class="tier-card" class:highlight={tier.highlight}>
        {#if tier.highlight}
          <span class="tier-badge">Most popular</span>
        {/if}
        <h3 class="tier-name">{tier.name}</h3>
        <div class="tier-price">
          <span class="price">{tier.price}</span>
          <span class="period">{tier.period}</span>
        </div>
        <p class="tier-desc">{tier.desc}</p>
        <button
          class="tier-cta"
          class:primary={tier.highlight}
          onclick={() => router.navigate('dashboard')}
        >
          {tier.cta}
        </button>
        <ul class="tier-features">
          {#each tier.features as feat}
            <li>
              <span class="check">✓</span>
              {feat}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>

  <div class="pricing-faq">
    <h2>FAQ</h2>
    <div class="faq-grid">
      <div class="faq-item">
        <h4>Can I switch plans?</h4>
        <p>Yes, upgrade or downgrade anytime. Changes take effect immediately.</p>
      </div>
      <div class="faq-item">
        <h4>What counts as a seat?</h4>
        <p>Each team member who edits documents occupies a seat. Viewers are free.</p>
      </div>
      <div class="faq-item">
        <h4>Is there a free trial?</h4>
        <p>Free tier is a full trial — not a toy. Pro is live on day one.</p>
      </div>
      <div class="faq-item">
        <h4>Self-hosted available?</h4>
        <p>Managed hosting / VPC deploy is available on the Enterprise tier.</p>
      </div>
    </div>
  </div>
</div>

<style>
  .pricing {
    max-width: 1080px;
    margin: 0 auto;
    padding: 4rem 2rem;
  }

  .pricing-header {
    text-align: center;
    margin-bottom: 3rem;
  }

  .pricing-header h1 {
    font-size: 2rem;
    font-weight: 700;
    color: #141414;
    margin: 0 0 0.5rem;
  }

  .pricing-header p {
    font-size: 1.125rem;
    color: #575757;
    margin: 0;
  }

  .tier-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 1.25rem;
    margin-bottom: 4rem;
  }

  .tier-card {
    position: relative;
    padding: 1.5rem;
    background: #fff;
    border: 1px solid #EBEBEB;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
  }

  .tier-card.highlight {
    border-color: #5C7CFF;
    box-shadow: 0 0 0 1px #5C7CFF, 0 4px 16px rgba(92, 124, 255, 0.1);
  }

  .tier-badge {
    position: absolute;
    top: -12px;
    left: 50%;
    transform: translateX(-50%);
    padding: 0.25rem 0.75rem;
    font-size: 0.7rem;
    font-weight: 600;
    color: #fff;
    background: #5C7CFF;
    border-radius: 999px;
    white-space: nowrap;
  }

  .tier-name {
    font-size: 1rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.75rem;
  }

  .tier-price {
    margin-bottom: 0.5rem;
  }

  .price {
    font-size: 2rem;
    font-weight: 700;
    color: #141414;
  }

  .period {
    font-size: 0.875rem;
    color: #8C8C8C;
  }

  .tier-desc {
    font-size: 0.875rem;
    line-height: 1.5;
    color: #575757;
    margin: 0 0 1.25rem;
    flex: 1;
  }

  .tier-cta {
    width: 100%;
    padding: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #141414;
    background: #fff;
    border: 1px solid #E0E0E0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 150ms ease;
    margin-bottom: 1.25rem;
  }

  .tier-cta:hover {
    background: #F5F5F5;
  }

  .tier-cta.primary {
    color: #fff;
    background: #5C7CFF;
    border-color: #5C7CFF;
  }

  .tier-cta.primary:hover {
    background: #4A6AE8;
  }

  .tier-features {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .tier-features li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8125rem;
    color: #575757;
  }

  .check {
    color: #14AE5C;
    font-weight: 600;
    font-size: 0.75rem;
  }

  .pricing-faq h2 {
    font-size: 1.25rem;
    font-weight: 600;
    color: #141414;
    text-align: center;
    margin: 0 0 1.5rem;
  }

  .faq-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem;
  }

  .faq-item h4 {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.25rem;
  }

  .faq-item p {
    font-size: 0.875rem;
    line-height: 1.5;
    color: #575757;
    margin: 0;
  }
</style>
