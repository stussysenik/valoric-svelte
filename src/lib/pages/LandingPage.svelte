<script lang="ts">
  import { router } from '$lib/router.js'
</script>

<!-- Hero -->
<section class="bg-paper-20 tc pv4 pv5-l ph3">
  <h1 class="f1 fw7 mb2">Valoric</h1>
  <p class="f3 ink-70 mb4 mw7 center">
    The visual code builder for product teams. Build real Svelte and HTML pages with a node graph. Collaborate in real-time.
  </p>
  <div class="flex flex-wrap justify-center gap3">
    <button
      class="bg-blue-60 white pa3 br2 bn f5 pointer hover-bg-blue-70"
      onclick={() => router.navigate('pricing')}
    >
      Start building
    </button>
    <button
      class="bg-white pa3 br2 ba b--paper-40 f5 pointer hover-bg-paper-20"
      onclick={() => router.navigate('dashboard')}
    >
      Open editor
    </button>
  </div>
</section>

<!-- Features grid -->
<section class="pa4 pa5-l mw8 center">
  <h2 class="f3 fw6 tc mb4">Why teams choose Valoric</h2>
  <div class="flex flex-wrap">
    <!-- Card 1 -->
    <div class="w-100 w-50-l pa2">
      <div class="bg-white br2 pa3 ba b--paper-30 h-100">
        <h3 class="f5 fw6 mb2">Visual node graph</h3>
        <p class="ink-70 f6">Build pages by connecting nodes. No hand-wiring component trees. The graph is your source of truth.</p>
      </div>
    </div>
    <!-- Card 2 -->
    <div class="w-100 w-50-l pa2">
      <div class="bg-white br2 pa3 ba b--paper-30 h-100">
        <h3 class="f5 fw6 mb2">Real code output</h3>
        <p class="ink-70 f6">Generates clean Svelte and HTML. Not a proprietary runtime. You own the output.</p>
      </div>
    </div>
    <!-- Card 3 -->
    <div class="w-100 w-50-l pa2">
      <div class="bg-white br2 pa3 ba b--paper-30 h-100">
        <h3 class="f5 fw6 mb2">Real-time multiplayer</h3>
        <p class="ink-70 f6">Edit together with presence and cursors. CRDTs keep everyone in sync — online or offline.</p>
      </div>
    </div>
    <!-- Card 4 -->
    <div class="w-100 w-50-l pa2">
      <div class="bg-white br2 pa3 ba b--paper-30 h-100">
        <h3 class="f5 fw6 mb2">AI generative layer</h3>
        <p class="ink-70 f6">Describe what you want. The prompt panel generates graph nodes. Edit them visually after.</p>
      </div>
    </div>
  </div>
</section>

<!-- CTA -->
<section class="bg-ink-100 tc pv4 pv5-l ph3">
  <h2 class="f3 fw6 white mb3">Ready to build?</h2>
  <p class="ink-50 f5 mb4 mw6 center">
    Start with a free trial. No credit card. Pro tier unlocks unlimited projects and team seats.
  </p>
  <button
    class="bg-blue-60 white pa3 br2 bn f5 pointer hover-bg-blue-70"
    onclick={() => router.navigate('pricing')}
  >
    See pricing
  </button>
</section>
