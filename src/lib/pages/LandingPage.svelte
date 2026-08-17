<script lang="ts">
  import { router } from '$lib/router.js'
  import { homeScreen, setHomeScreen, STACK_COMPARISONS, VIEW_STEPS } from '$lib/stores/view-system.js'

  let home = $derived($homeScreen)

  function openEditorAsHome() {
    setHomeScreen('editor')
    router.navigate('editor')
  }
</script>

<!-- Hero -->
<section class="bg-paper-20 tc pv4 pv5-l ph3 bb b--paper-30">
  <div class="mw8 center">
    <!-- Free Kernel Badge -->
    <div class="inline-flex items-center gap2 bg-white ba b--paper-30 ph3 py1 br999 mb3">
      <span class="w2 h2 br-100 bg-green-500 inline-block" style="width: 8px; height: 8px;"></span>
      <span class="f7 fw6 ink-80">Free Reactive Microkernel Core</span>
      <span class="f7 ink-50">• 0ms Round-Trip • Zero jQuery</span>
    </div>

    <h1 class="f1 fw8 mb2 lh-title">
      The Visual Code Engine That Replaces Legacy jQuery Stacks
    </h1>
    <p class="f4 ink-70 mb4 mw7 center lh-copy">
      Build and ship production-ready Svelte and HTML pages with a local-first node graph. 
      Real-time multiplayer, instant IR compiler, and zero runtime overhead.
    </p>

    <!-- CTAs -->
    <div class="flex flex-wrap justify-center items-center gap3 mb4">
      <button
        class="bg-blue-60 white pa3 ph4 br2 bn f5 fw6 pointer hover-bg-blue-70 shadow-sm"
        onclick={() => router.navigate('editor')}
      >
        Open Free Editor →
      </button>

      <button
        class="bg-white pa3 ph4 br2 ba b--paper-40 f5 pointer hover-bg-paper-20"
        onclick={openEditorAsHome}
        title="Always open directly into the editor when visiting Valoric"
      >
        {home === 'editor' ? '★ Editor is Default Home' : 'Set Editor as Default Home'}
      </button>

      <button
        class="bg-transparent pa3 ph3 br2 bn f5 ink-70 pointer hover-ink-100"
        onclick={() => router.navigate('pricing')}
      >
        View Pricing ($29/mo)
      </button>
    </div>

    <!-- Live Kernel Telemetry Bar -->
    <div class="bg-white pa3 br3 ba b--paper-30 mw7 center flex flex-wrap justify-between items-center text-left">
      <div class="w-100 w-33-ns pa2 tc">
        <div class="f3 fw7 blue-60">&lt; 0.2ms</div>
        <div class="f7 ink-60 uppercase fw6">Fold Latency</div>
      </div>
      <div class="w-100 w-33-ns pa2 tc bt bt-0-ns bl-ns b--paper-30">
        <div class="f3 fw7 green-600">0 kB</div>
        <div class="f7 ink-60 uppercase fw6">Runtime Bloat (No jQuery)</div>
      </div>
      <div class="w-100 w-33-ns pa2 tc bt bt-0-ns bl-ns b--paper-30">
        <div class="f3 fw7 purple-600">100%</div>
        <div class="f7 ink-60 uppercase fw6">Client Local-First</div>
      </div>
    </div>
  </div>
</section>

<!-- Direct Comparison: Valoric vs Legacy jQuery Stacks -->
<section class="pa4 pa5-l mw8 center">
  <div class="tc mb4">
    <h2 class="f2 fw7 mb2">Why Modern B2B Teams Fire Legacy Stacks</h2>
    <p class="ink-70 f5 mw6 center">Stop debugging broken DOM selectors and messy script tags. The microkernel compiles directly to typed code.</p>
  </div>

  <div class="bg-white br3 ba b--paper-30 overflow-hidden shadow-sm">
    <div class="flex bg-paper-20 pa3 bb b--paper-30 f7 fw7 uppercase ink-70">
      <div class="w-25">Capability</div>
      <div class="w-40 blue-60">Valoric (Svelte + Free Microkernel)</div>
      <div class="w-35 ink-50">Legacy jQuery / CMS / Templates</div>
    </div>
    {#each STACK_COMPARISONS as comp, i}
      <div class="flex pa3 f6 items-center {i % 2 === 1 ? 'bg-paper-10' : 'bg-white'} bb b--paper-20">
        <div class="w-25 fw6 ink-90">{comp.dimension}</div>
        <div class="w-40 blue-70 pr3 fw5">✓ {comp.valoric}</div>
        <div class="w-35 ink-50 strike-through-text">✕ {comp.legacyJquery}</div>
      </div>
    {/each}
  </div>
</section>

<!-- The Order of View Pipeline -->
<section class="bg-paper-20 pa4 pa5-l bb bt b--paper-30">
  <div class="mw8 center">
    <h2 class="f2 fw7 tc mb2">The End-to-End Product Pipeline</h2>
    <p class="ink-70 f5 tc mb4 mw6 center">From visual node canvas to team approval and custom domain hosting.</p>

    <div class="flex flex-wrap">
      {#each VIEW_STEPS as step, i}
        <div class="w-100 w-50-m w-33-l pa2">
          <!-- svelte-ignore a11y_click_events_have_key_events -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <div
            class="bg-white br2 pa3 ba b--paper-30 h-100 pointer hover-bg-paper-10 transition-all flex flex-column justify-between"
            onclick={() => router.navigate(step.route)}
          >
            <div>
              <div class="flex items-center justify-between mb2">
                <span class="f4 bg-paper-20 pa2 br2">{step.icon}</span>
                <span class="f7 fw7 uppercase ink-40">Step {i + 1}</span>
              </div>
              <h3 class="f5 fw6 mb1">{step.label}</h3>
              <p class="ink-70 f6 mb3">{step.description}</p>
            </div>
            <span class="blue-60 f7 fw6">Launch View →</span>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- CTA & Monetization -->
<section class="bg-ink-100 tc pv5 ph3">
  <div class="mw7 center">
    <h2 class="f2 fw7 white mb2">Ready to Upgrade Your Web Stack?</h2>
    <p class="ink-40 f5 mb4 lh-copy">
      Start free with the open microkernel. Upgrade to Pro ($29/seat) or Business ($79/seat) when you need multiplayer real-time collaboration and custom domain hosting.
    </p>
    <div class="flex flex-wrap justify-center gap3">
      <button
        class="bg-blue-60 white pa3 ph4 br2 bn f5 fw6 pointer hover-bg-blue-70"
        onclick={() => router.navigate('editor')}
      >
        Launch Open Editor
      </button>
      <button
        class="bg-white-10 white pa3 ph4 br2 bn f5 pointer hover-bg-white-20"
        onclick={() => router.navigate('pricing')}
      >
        Compare Pricing Plans
      </button>
    </div>
  </div>
</section>
