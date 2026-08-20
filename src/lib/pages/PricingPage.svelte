<script lang="ts">
  import { router } from '$lib/router.js'

  const tiers = [
    {
      id: 'free',
      name: 'Free',
      price: '$0',
      period: 'forever',
      tagline: 'Try the workflow',
      features: ['1 project', '3 nodes max', 'HTML export', 'Community support'],
      cta: 'Get started',
      primary: false,
    },
    {
      id: 'pro',
      name: 'Pro',
      price: '$29',
      period: '/seat/mo',
      tagline: 'For power users',
      features: ['Unlimited projects', 'AI prompt panel', 'Svelte + HTML export', 'Version history', 'Email support'],
      cta: 'Start Pro',
      primary: true,
      popular: true,
    },
    {
      id: 'business',
      name: 'Business',
      price: '$79',
      period: '/seat/mo',
      tagline: 'For teams',
      features: ['Everything in Pro', 'Real-time multiplayer', 'Approval workflow', 'Shared libraries', 'Audit log'],
      cta: 'Start Business',
      primary: false,
    },
    {
      id: 'managed',
      name: 'Managed',
      price: 'Custom',
      period: 'VPC + SLA',
      tagline: 'For enterprise',
      features: ['Everything in Business', 'VPC deployment', 'SCIM/SAML SSO', 'Dedicated instance', 'Custom emit targets'],
      cta: 'Contact sales',
      primary: false,
    },
  ]

  const faqs = [
    { q: 'Can I export my code?', a: 'Yes. Pro and above export clean Svelte 5 and standalone HTML. You own the output — zero runtime lock-in.' },
    { q: 'Is the free tier a trial?', a: 'No. Free is a real product with 1 project and up to 3 nodes. Upgrade when you need more.' },
    { q: 'How does multiplayer work?', a: 'CRDTs sync edits in real-time via a WebSocket relay. Works offline — changes converge when you reconnect. No server round-trip for convergence.' },
    { q: 'What is Managed hosting?', a: 'Valoric deployed in your VPC with SCIM/SAML SSO, dedicated infrastructure, SLA, and custom emit targets. Floor $1k/mo.' },
    { q: 'How is billing calculated?', a: 'Per seat per month. Add or remove seats anytime. Annual billing gets 2 months free.' },
    { q: 'What emit targets are supported?', a: 'Svelte 5 components, standalone HTML/CSS, SVG assets, PNG/PDF handoff. More targets (React, Vue) on the roadmap.' },
  ]

  const comparisons = [
    { feature: 'Projects', free: '1', pro: '∞', business: '∞', managed: '∞' },
    { feature: 'Nodes per project', free: '3', pro: '∞', business: '∞', managed: '∞' },
    { feature: 'HTML export', free: '✓', pro: '✓', business: '✓', managed: '✓' },
    { feature: 'Svelte 5 export', free: '—', pro: '✓', business: '✓', managed: '✓' },
    { feature: 'AI prompt panel', free: '—', pro: '✓', business: '✓', managed: '✓' },
    { feature: 'Real-time multiplayer', free: '—', pro: '—', business: '✓', managed: '✓' },
    { feature: 'Approval workflow', free: '—', pro: '—', business: '✓', managed: '✓' },
    { feature: 'Audit log', free: '—', pro: '—', business: '✓', managed: '✓' },
    { feature: 'SSO / SCIM', free: '—', pro: '—', business: '—', managed: '✓' },
    { feature: 'VPC deployment', free: '—', pro: '—', business: '—', managed: '✓' },
  ]
</script>

<div class="pa4 l:pa5 mw8 center">
  <div class="tc mb5">
    <h1 class="f1 l:f-headline fw8 mb2">Pricing</h1>
    <p class="f4 l:f3 ink-70 mw6 center lh-copy">Free to start. Scale when your team does. No hidden fees, no usage-based surprises.</p>
  </div>

  <!-- Tier grid -->
  <div class="flex flex-wrap gap3 mb5">
    {#each tiers as tier}
      <div class="w-100 m:w-50 l:w-25">
        <div class="bg-white br2 pa3 h-100 flex flex-column shadow-1 transition-all"
          class:ba={tier.primary}
          class:b--blue-60={tier.primary}
          class:b--paper-30={!tier.primary}
          class:shadow-2={tier.primary}
        >
          <div class="flex items-center justify-between mb1">
            <h2 class="f5 fw6">{tier.name}</h2>
            {#if tier.popular}
              <span class="f7 bg-blue-10 blue-60 ph2 pv1 br1">Popular</span>
            {/if}
          </div>
          <p class="ink-50 f7 mb2">{tier.tagline}</p>
          <div class="mb2">
            <span class="f2 l:f1 fw7">{tier.price}</span>
            <span class="ink-50 f6">{tier.period}</span>
          </div>
          <ul class="list pl0 flex-1 mb3">
            {#each tier.features as f}
              <li class="f7 mb1 ink-70 lh-copy">✓ {f}</li>
            {/each}
          </ul>
          <button
            class="w-100 pa2 br2 bn f6 fw6 pointer transition-all"
            class:bg-blue-60={tier.primary}
            class:white={tier.primary}
            class:hover-bg-blue-70={tier.primary}
            class:bg-paper-20={!tier.primary}
            class:hover-bg-paper-30={!tier.primary}
            onclick={() => router.navigate(tier.id === 'managed' ? 'settings' : 'dashboard')}
          >
            {tier.cta}
          </button>
        </div>
      </div>
    {/each}
  </div>

  <!-- Feature comparison table -->
  <div class="bg-white br2 ba b--paper-30 overflow-hidden mb5 shadow-1">
    <h2 class="f5 fw6 pa3 bb b--paper-30 mb0">Feature comparison</h2>
    <div class="overflow-x-auto">
      <table class="w-100 f6 collapse">
        <thead>
          <tr class="bg-paper-20">
            <th class="tl pa2 f7">Feature</th>
            <th class="tc pa2 f7">Free</th>
            <th class="tc pa2 f7">Pro</th>
            <th class="tc pa2 f7 blue-60">Business</th>
            <th class="tc pa2 f7">Managed</th>
          </tr>
        </thead>
        <tbody>
          {#each comparisons as row}
            <tr class="bt b--paper-30">
              <td class="pa2 fw6">{row.feature}</td>
              <td class="pa2 tc">{row.free}</td>
              <td class="pa2 tc">{row.pro}</td>
              <td class="pa2 tc bg-blue-5">{row.business}</td>
              <td class="pa2 tc">{row.managed}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <!-- FAQ -->
  <h2 class="f3 l:f2 fw7 tc mb4">Frequently asked questions</h2>
  <div class="flex flex-wrap gap3 mb4">
    {#each faqs as faq}
      <div class="w-100 l:w-50">
        <div class="bg-white br2 pa3 ba b--paper-30 shadow-1 h-100">
          <h3 class="f5 fw6 mb1">{faq.q}</h3>
          <p class="ink-70 f6 lh-copy">{faq.a}</p>
        </div>
      </div>
    {/each}
  </div>

  <!-- CTA -->
  <div class="bg-ink-100 br2 pa4 tc shadow-3">
    <h2 class="f3 l:f2 fw7 white mb2">Ready to ship?</h2>
    <p class="ink-40 f5 mb3 lh-copy">Free microkernel, open source core, charge from day one for teams.</p>
    <div class="flex flex-wrap justify-center gap2">
      <button class="bg-blue-60 white pa3 ph4 br2 bn f5 fw6 pointer hover-bg-blue-70 transition-all" onclick={() => router.navigate('editor')}>
        Open Editor
      </button>
      <button class="bg-white-10 white pa3 ph4 br2 bn f5 pointer hover-bg-white-20 transition-all" onclick={() => router.navigate('dashboard')}>
        Go to Dashboard
      </button>
    </div>
  </div>
</div>
