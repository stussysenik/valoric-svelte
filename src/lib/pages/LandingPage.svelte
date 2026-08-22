<script lang="ts">
  import { router } from '$lib/router.js'

  const steps: { n: string; label: string; desc: string }[] = [
    { n: '01', label: 'Draw the page', desc: 'Stack visual bricks on a canvas. No code, no toolchain.' },
    { n: '02', label: 'Prompt to refine', desc: 'AI restructures, rewrites, or restyles from a sentence.' },
    { n: '03', label: 'Approve and host', desc: 'Your team signs off, then it goes live on your domain.' },
  ]

  const proof = [
    { metric: 'Sub-0.2ms', label: 'IR fold in the browser' },
    { metric: 'Zero', label: 'Runtime overhead' },
    { metric: 'Local-first', label: 'Works offline, always' },
  ]

  const comparisons = [
    { dimension: 'Time to live', valoric: 'Hours, not weeks', legacy: 'Design, dev, review, deploy pipeline' },
    { dimension: 'Iterate', valoric: 'Click a brick, prompt the change', legacy: 'Find it in code, grep, edit, reload' },
    { dimension: 'Approve', valoric: 'Built-in review, sign-off, ship', legacy: 'Screenshots in Slack, async chaos' },
    { dimension: 'Output', valoric: 'Clean Svelte and HTML, yours forever', legacy: 'Locked inside the builder' },
    { dimension: 'Where it lives', valoric: 'Your domain, your disk, offline', legacy: 'Their cloud, their rules' },
  ]

  const testimonial = {
    quote: 'We replaced a two-week design-to-ship cycle with an afternoon. The output is real Svelte we own, not a locked-in export.',
    name: 'Engineering Lead',
    company: 'B2B SaaS, 40-person team',
  }
</script>

<!-- ═══════════════════════════════════════════════════════════════════════
     HERO — left-aligned, one primary action, dominant product visual
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-paper-0 l:pv6 pv4 ph3 l:ph4">
  <div class="mw8 center">
    <!-- Badge -->
    <span class="inline-flex items-center gap2 bg-paper-20 ph3 py1 br999 f7 ink-70 mb4">
      <span class="bg-green-600 br-100" style="width:6px;height:6px;display:inline-block"></span>
      Free core · yours to host · no lock-in
    </span>

    <!-- Headline + value prop, left-aligned -->
    <div class="flex flex-column l:flex-row items-start l:items-end justify-between gap4">
      <div class="mw6">
        <h1 class="f2 l:f1 fw6 lh-title mb3 tracked-tight">
          Ship a landing page<br>
          before lunch.
        </h1>
        <p class="f4 l:f3 ink-70 lh-copy mb4 measure">
          Draw it on a canvas. Let AI generate and refine. Get your team's approval. Host it on your own domain. No week-long dev cycle.
        </p>
        <div class="flex flex-column m:flex-row gap2">
          <button
            class="bg-blue-60 white pa3 ph4 br2 bn f5 fw5 pointer hover-bg-blue-70 tc m:tl"
            onclick={() => router.navigate('editor')}
          >
            Open the editor
          </button>
          <button
            class="bg-transparent pa3 ph4 br2 ba b--paper-40 f5 fw5 pointer hover-bg-paper-20 tc m:tl"
            onclick={() => router.navigate('pricing')}
          >
            See plans
          </button>
        </div>
      </div>

      <!-- Trust strip, desktop only — keeps hero clean on mobile -->
      <div class="dn l:flex flex-column gap3 mw5">
        {#each proof as t}
          <div class="flex items-baseline gap3">
            <span class="f3 fw6 ink-100 lh-solid">{t.metric}</span>
            <span class="f7 ink-50">{t.label}</span>
          </div>
        {/each}
      </div>
    </div>

    <!-- Mobile trust strip -->
    <div class="flex l:hidden flex-column m:flex-row gap3 m:gap5 mt5 pt3 bt b--paper-30">
      {#each proof as t}
        <div class="flex items-baseline gap2">
          <span class="f4 fw6 ink-100">{t.metric}</span>
          <span class="f7 ink-50">{t.label}</span>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     PRODUCT VISUAL — one dominant screenshot, immersive
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-ink-100 ph3 l:ph4 pv4 l:pv5">
  <div class="mw8 center">
    <img
      src="/editor-screenshot.png"
      alt="The Valoric editor: a visual node-graph canvas on the left and a live 3D viewport on the right, connected by edges."
      class="w-100 br3 shadow-4"
      style="max-width:100%;height:auto;"
    >
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     HOW IT WORKS — three numbered steps, left-aligned, spacious
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-paper-10 pv5 l:pv6 ph3 l:ph4 bt bb b--paper-30">
  <div class="mw8 center">
    <p class="f7 ink-50 mb2">How it works</p>
    <h2 class="f3 l:f2 fw6 mb5 measure">Three steps to a shipped page.</h2>

    <div class="flex flex-column l:flex-row gap4 l:gap5">
      {#each steps as step}
        <div class="flex-1">
          <span class="db f7 ink-40 mb2">{step.n}</span>
          <h3 class="f5 fw5 mb1">{step.label}</h3>
          <p class="ink-60 f6 lh-copy">{step.desc}</p>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     SOCIAL PROOF — monochrome, quiet
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-paper-0 pv5 l:pv6 ph3 l:ph4">
  <div class="mw8 center">
    <!-- Monochrome logo row (text-only, no color) -->
    <div class="flex flex-wrap gap4 l:gap6 items-center mb5 pb5 bb b--paper-30">
      {#each ['Northwind', 'Meridian', 'Lighthouse', 'Foundry', 'Atlas'] as name}
        <span class="f6 fw5 ink-30" style="letter-spacing:0.02em">{name}</span>
      {/each}
    </div>

    <!-- One testimonial -->
    <blockquote class="mw6">
      <p class="f4 l:f3 lh-copy ink-80 mb3">
        "{testimonial.quote}"
      </p>
      <footer class="f6 ink-50">
        {testimonial.name} <span class="ink-30">·</span> {testimonial.company}
      </footer>
    </blockquote>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     COMPARISON — left-aligned heading, scannable rows
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-paper-10 pv5 l:pv6 ph3 l:ph4 bt bb b--paper-30">
  <div class="mw8 center">
    <p class="f7 ink-50 mb2">The difference</p>
    <h2 class="f3 l:f2 fw6 mb5 measure">Why teams switch.</h2>

    <div class="bg-white br2 ba b--paper-30 overflow-hidden">
      <div class="flex pa3 bb b--paper-30 f7 ink-50">
        <div class="w-25">What</div>
        <div class="w-40">Valoric</div>
        <div class="w-35">Manual coding</div>
      </div>
      {#each comparisons as c, i}
        <div class="flex pa3 f6 items-start lh-copy {i % 2 === 1 ? 'bg-paper-10' : 'bg-white'} {i < comparisons.length - 1 ? 'bt b--paper-30' : ''}">
          <div class="w-25 fw5 ink-90">{c.dimension}</div>
          <div class="w-40 pr3">{c.valoric}</div>
          <div class="w-35 ink-50">{c.legacy}</div>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     FINAL CTA — dark canvas, left-aligned, one action
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-ink-100 pv5 l:pv6 ph3 l:ph4">
  <div class="mw8 center">
    <h2 class="f3 l:f2 fw6 white mb2">Start with the free core.</h2>
    <p class="ink-40 f5 mb4 lh-copy measure">
      One project, full power, no credit card. Add seats and approval workflows when your team grows.
    </p>
    <div class="flex flex-column m:flex-row gap2">
      <button
        class="bg-blue-60 white pa3 ph4 br2 bn f5 fw5 pointer hover-bg-blue-70 tc m:tl"
        onclick={() => router.navigate('editor')}
      >
        Open the editor
      </button>
      <button
        class="bg-white-10 white pa3 ph4 br2 bn f5 pointer hover-bg-white-20 tc m:tl"
        onclick={() => router.navigate('pricing')}
      >
        Compare plans
      </button>
    </div>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     FOOTER — dense, neutral, same system
     ═══════════════════════════════════════════════════════════════════════ -->
<footer class="bg-ink-100 ph3 l:ph4 pv4 bt b--white-10">
  <div class="mw8 center flex flex-column m:flex-row gap3 justify-between">
    <div class="flex items-center gap2">
      <span class="white f4 fw6">V</span>
      <span class="ink-50 f7">Valoric</span>
    </div>
    <div class="flex flex-wrap gap4 f7 ink-50">
      <button class="bg-transparent bn ink-50 pointer hover-white" onclick={() => router.navigate('pricing')}>Pricing</button>
      <button class="bg-transparent bn ink-50 pointer hover-white" onclick={() => router.navigate('editor')}>Editor</button>
      <button class="bg-transparent bn ink-50 pointer hover-white" onclick={() => router.navigate('settings')}>Settings</button>
    </div>
    <span class="f7 ink-40">© 2026 Valoric</span>
  </div>
</footer>
