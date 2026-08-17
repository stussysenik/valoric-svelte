<script lang="ts">
  import { router } from '$lib/router.js'

  const tiers = [
    {
      name: 'Free',
      price: '$0',
      period: 'forever',
      features: ['1 project', '3 nodes max', 'Export HTML', 'Community support'],
      cta: 'Get started',
      primary: false
    },
    {
      name: 'Pro',
      price: '$29',
      period: '/seat/mo',
      features: ['Unlimited projects', 'Unlimited nodes', 'Export Svelte + HTML', 'AI prompt panel', 'Priority support'],
      cta: 'Start trial',
      primary: true
    },
    {
      name: 'Business',
      price: '$79',
      period: '/seat/mo',
      features: ['Everything in Pro', 'Real-time multiplayer', 'Team workspaces', 'SSO', 'Audit log'],
      cta: 'Start trial',
      primary: false
    },
    {
      name: 'Managed',
      price: 'Custom',
      period: 'hosting',
      features: ['Everything in Business', 'VPC deployment', 'Dedicated support', 'SLA', 'Custom integrations'],
      cta: 'Contact sales',
      primary: false
    }
  ]
</script>

<section class="pa4 pa5-l mw8 center">
  <h1 class="f1 fw7 tc mb2">Pricing</h1>
  <p class="f4 ink-70 tc mb5">Scale with your team. No hidden fees.</p>

  <!-- Tier grid: 1 col mobile, 2 col tablet, 4 col desktop -->
  <div class="flex flex-wrap">
    {#each tiers as tier}
      <div class="w-100 w-50-m w-25-l pa2">
        <div
          class="bg-white br2 pa3 h-100 flex flex-column"
          class:ba={tier.primary}
          class:b--blue-60={tier.primary}
          class:b--paper-30={!tier.primary}
        >
          <h2 class="f5 fw6 mb1">{tier.name}</h2>
          <div class="mb3">
            <span class="f2 fw7">{tier.price}</span>
            <span class="ink-50 f6">{tier.period}</span>
          </div>
          <ul class="list pl0 flex-1 mb3">
            {#each tier.features as feature}
              <li class="f6 mb1 ink-70">✓ {feature}</li>
            {/each}
          </ul>
          <button
            class="w-100 pa2 br2 bn f6 pointer"
            class:bg-blue-60={tier.primary}
            class:white={tier.primary}
            class:hover-bg-blue-70={tier.primary}
            class:bg-paper-20={!tier.primary}
            class:hover-bg-paper-30={!tier.primary}
            onclick={() => router.navigate('dashboard')}
          >
            {tier.cta}
          </button>
        </div>
      </div>
    {/each}
  </div>

  <!-- FAQ -->
  <div class="mt5">
    <h2 class="f3 fw6 tc mb4">FAQ</h2>
    <div class="flex flex-wrap">
      <div class="w-100 w-50-l pa2">
        <h3 class="f5 fw6 mb1">Can I export my code?</h3>
        <p class="ink-70 f6">Yes. Pro and above export clean Svelte and HTML. You own the output — no runtime lock-in.</p>
      </div>
      <div class="w-100 w-50-l pa2">
        <h3 class="f5 fw6 mb1">Is there a free tier?</h3>
        <p class="ink-70 f6">Yes. Free gives you 1 project with up to 3 nodes. Great for trying the workflow.</p>
      </div>
      <div class="w-100 w-50-l pa2">
        <h3 class="f5 fw6 mb1">How does multiplayer work?</h3>
        <p class="ink-70 f6">CRDTs sync edits in real-time. Works offline — changes merge when you reconnect.</p>
      </div>
      <div class="w-100 w-50-l pa2">
        <h3 class="f5 fw6 mb1">What is Managed hosting?</h3>
        <p class="ink-70 f6">We deploy Valoric in your VPC. Dedicated support, SLA, custom integrations.</p>
      </div>
    </div>
  </div>
</section>
