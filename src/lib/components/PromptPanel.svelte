<script lang="ts">
  let prompt = $state('')
  let generating = $state(false)

  function generate() {
    if (!prompt.trim()) return
    generating = true
    // In production: dispatch to AI generative layer
    setTimeout(() => {
      generating = false
      prompt = ''
    }, 800)
  }
</script>

<!-- Prompt panel -->
<div class="pa3">
  <h3 class="f6 fw6 mb1">AI Prompt</h3>
  <p class="f7 ink-50 mb2">Describe what you want to build.</p>

  <textarea
    bind:value={prompt}
    placeholder="e.g. A landing page with a hero, features grid, and CTA"
    class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 f6 outline-0 resize-none focus-b--blue-60 transition-all"
    rows="3"
  ></textarea>

  <button
    class="w-100 mt2 bg-blue-60 white pa2 br2 bn f6 pointer hover-bg-blue-70 transition-all disabled-o-50 disabled-pointer-events-none"
    onclick={generate}
    disabled={generating || !prompt.trim()}
  >
    {generating ? 'Generating...' : 'Generate'}
  </button>
</div>
