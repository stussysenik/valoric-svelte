<script lang="ts">
  import { router } from '$lib/router.js'

  const steps = [
    { icon: '◳', label: 'Draw the page', desc: 'Stack visual bricks on a canvas — no code' },
    { icon: '✦', label: 'Prompt to refine', desc: 'AI restructures, rewrites, or restyles from a sentence' },
    { icon: '⬡', label: 'Approve and host', desc: 'Your team signs off, then it goes live on your domain' },
  ]

  const comparisons = [
    { dimension: 'Time to live', valoric: 'Hours, not weeks', legacy: 'Design → dev → review → deploy pipeline' },
    { dimension: 'Iterate', valoric: 'Click a brick, prompt the change', legacy: 'Find it in code, grep, edit, reload' },
    { dimension: 'Approve', valoric: 'Built-in review → sign-off → ship', legacy: 'Screenshots in Slack, async chaos' },
    { dimension: 'Output', valoric: 'Clean Svelte + HTML, yours forever', legacy: 'Locked inside the builder' },
    { dimension: 'Where it lives', valoric: 'Your domain, your disk, offline', legacy: 'Their cloud, their rules' },
  ]

  const trust = [
    { metric: 'Sub-0.2ms', label: 'IR fold in browser' },
    { metric: '0 kB', label: 'Runtime overhead' },
    { metric: 'Local-first', label: 'Works offline, always' },
  ]
</script>

<!-- ═══════════════════════════════════════════════════════════════════════
     HERO
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-paper-20 pv4 ph3 overflow-hidden">
  <div class="mw8 center pv4-l">
    <!-- Badge -->
    <div class="tc mb4">
      <span class="inline-flex items-center gap2 bg-white ba b--paper-40 ph3 py1 br999 f7 fw5 ink-70">
        <span class="bg-green-600 br-100" style="width:6px;height:6px;display:inline-block"></span>
        Free core · Yours to host · No lock-in
      </span>
    </div>

    <!-- Headline -->
    <h1 class="f2 f1-l fw8 lh-title tc mw6 center mb3 tracked-tight">
      Ship a landing page<br>
      <span class="blue-60">before lunch.</span>
    </h1>

    <p class="f4 f3-l ink-70 tc mw6 center lh-copy mb4">
      Draw it on a canvas. Let AI generate and refine. Get your team's approval. Host it on your own domain. No week-long dev cycle.
    </p>

    <!-- Visual proof: the modular-brick canvas, live in CSS -->
    <div class="mw8 center mb5">
      <div class="bg-ink-100 br3 pa3 shadow-3">
        <!-- canvas grid -->
        <div class="relative w-100" style="aspect-ratio:16/9;background-image:radial-gradient(circle,#2a2a2a 1px,transparent 1px);background-size:24px 24px;">
          <!-- brick: page frame -->
          <div class="absolute bg-white br2 pa2" style="left:8%;top:14%;width:58%;height:72%;">
            <!-- brick: hero band -->
            <div class="bg-paper-20 br1 mb2" style="height:38%;"></div>
            <!-- brick: heading line -->
            <div class="bg-ink-100 br1 mb1" style="width:42%;height:8px;"></div>
            <div class="bg-paper-40 br1 mb2" style="width:60%;height:6px;"></div>
            <!-- brick: row of cards -->
            <div class="flex gap2">
              <div class="flex-1 bg-paper-20 br1" style="height:32px;"></div>
              <div class="flex-1 bg-paper-20 br1" style="height:32px;"></div>
              <div class="flex-1 bg-paper-20 br1" style="height:32px;"></div>
            </div>
          </div>
          <!-- selection ring around the active brick -->
          <div class="absolute br2 ba b--blue-60 pointer-events-none" style="left:7%;top:13%;width:60%;height:74%;"></div>
          <!-- floating prompt seam -->
          <div class="absolute right-2 bottom-2 bg-blue-60 white br2 pa2 f7 fw6 shadow-2" style="font-size:11px;">✦ Prompt to edit…</div>
        </div>
      </div>
    </div>

    <!-- CTAs -->
    <div class="flex flex-column flex-row-l flex-wrap justify-center items-center gap3 mb5">
      <button
        class="bg-blue-60 white pa3 ph4 br2 bn f5 fw6 pointer hover-bg-blue-70 shadow-2 w-100 w-auto-l"
        onclick={() => router.navigate('editor')}
      >
        Open the editor →
      </button>
      <button
        class="bg-white pa3 ph4 br2 ba b--paper-40 f5 fw5 pointer hover-bg-paper-20 w-100 w-auto-l"
        onclick={() => router.navigate('pricing')}
      >
        See plans
      </button>
    </div>

    <!-- Trust strip — replaces telemetry with human-meaningful proof -->
    <div class="bg-white br2 ba b--paper-40 pa3 mw7 center flex flex-column flex-row-l justify-around items-center tc gap3 gap0-l">
      {#each trust as t}
        <div class="pa2">
          <div class="f4 f3-l fw7 ink-100">{t.metric}</div>
          <div class="f7 ink-50 uppercase tracked fw6">{t.label}</div>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     HOW IT WORKS — three steps, scannable
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="pa4 pa5-l mw8 center">
  <h2 class="f3 f2-l fw7 tc mb4">Three steps to a shipped page</h2>

  <div class="flex flex-column flex-row-l gap3">
    {#each steps as step, i}
      <div class="flex-1 bg-paper-20 br2 pa4">
        <div class="flex items-center justify-between mb2">
          <span class="f3">{step.icon}</span>
          <span class="f7 ink-40 fw7">0{i + 1}</span>
        </div>
        <h3 class="f5 fw6 mb1">{step.label}</h3>
        <p class="ink-70 f6 lh-copy">{step.desc}</p>
      </div>
    {/each}
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     COMPARISON — scannable, honest
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-paper-20 pa4 pa5-l bt bb b--paper-40">
  <div class="mw8 center">
    <h2 class="f3 f2-l fw7 tc mb4">The difference</h2>

    <div class="bg-white br2 ba b--paper-40 overflow-hidden shadow-1">
      <div class="flex bg-paper-20 pa3 bb b--paper-40 f7 fw7 uppercase tracked">
        <div class="w-25">What</div>
        <div class="w-40 blue-60">Valoric</div>
        <div class="w-35 ink-50">Manual coding</div>
      </div>
      {#each comparisons as c, i}
        <div class="flex pa3 f6 items-center lh-copy {i % 2 === 1 ? 'bg-paper-10' : 'bg-white'} {i < comparisons.length - 1 ? 'bt b--paper-30' : ''}">
          <div class="w-25 fw6 ink-90">{c.dimension}</div>
          <div class="w-40 pr3">{c.valoric}</div>
          <div class="w-35 ink-50">{c.legacy}</div>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- ═══════════════════════════════════════════════════════════════════════
     FINAL CTA
     ═══════════════════════════════════════════════════════════════════════ -->
<section class="bg-ink-100 pv5-l pv4 ph3">
  <div class="mw6 center tc">
    <h2 class="f3 f2-l fw7 white mb2">Start with the free core.</h2>
    <p class="ink-40 f5 mb4 lh-copy">
      One project, full power, no credit card. Add seats and approval workflows when your team grows.
    </p>
    <div class="flex flex-column flex-row-l flex-wrap justify-center gap3">
      <button
        class="bg-blue-60 white pa3 ph4 br2 bn f5 fw6 pointer hover-bg-blue-70 w-100 w-auto-l"
        onclick={() => router.navigate('editor')}
      >
        Open the editor →
      </button>
      <button
        class="bg-white-10 white pa3 ph4 br2 bn f5 pointer hover-bg-white-20 w-100 w-auto-l"
        onclick={() => router.navigate('pricing')}
      >
        Compare plans
      </button>
    </div>
  </div>
</section>
