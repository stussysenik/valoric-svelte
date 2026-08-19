<script lang="ts">
  import { document } from '$lib/stores/document.js'
  import { record } from '$lib/stores/log.js'
  import { createDefaultGenerator } from '$lib/ai/index.js'
  import { parseApp } from '$core/parse.js'
  import { RECIPES } from '$lib/ai/recipes.js'

  let prompt = $state('')
  let status = $state<'idle' | 'generating' | 'error'>('idle')
  let errorMsg = $state('')

  function fillRecipe(p: string) {
    prompt = p
  }

  async function generate() {
    const text = prompt.trim()
    if (!text || status === 'generating') return
    status = 'generating'
    errorMsg = ''
    const gen = createDefaultGenerator()
    try {
      const res = await gen.generate({ text, prior: '' })
      const parsed = parseApp(res.json)
      if (!parsed.ok) {
        status = 'error'
        errorMsg = `Refused: ${parsed.refusal.msg}`
        return
      }
      document.load(parsed.value)
      record('generate', 'document', `Generated from prompt (${gen.id})`, {
        a: 'golem',
        after: text.slice(0, 60),
      })
      status = 'idle'
      prompt = ''
    } catch (e) {
      status = 'error'
      errorMsg = e instanceof Error ? e.message : 'Generation failed'
    }
  }
</script>

<div class="pa3">
  <h3 class="f6 fw6 mb1">AI Prompt</h3>
  <p class="f7 ink-50 mb2">Describe what you want to build.</p>

  <!-- Recipe chips -->
  <div class="flex flex-wrap gap1 mb2">
    {#each RECIPES as r}
      <button
        class="pa1 ph2 br999 ba b--paper-40 bg-white f7 ink-70 pointer hover-bg-paper-20 transition-all"
        onclick={() => fillRecipe(r.prompt)}
        title={r.label}
      >
        <span class="mr1">{r.icon}</span>{r.label}
      </button>
    {/each}
  </div>

  <textarea
    bind:value={prompt}
    placeholder="e.g. A landing page with a hero, features grid, and CTA"
    class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 f6 outline-0 resize-none focus-b--blue-60 transition-all"
    rows="3"
  ></textarea>

  {#if status === 'error'}
    <p class="f7 red-60 mt2 mb1">{errorMsg}</p>
  {/if}

  <button
    class="w-100 mt2 bg-blue-60 white pa2 br2 bn f6 fw6 pointer hover-bg-blue-70 transition-all disabled-o-50 disabled-pointer-events-none"
    onclick={generate}
    disabled={status === 'generating' || !prompt.trim()}
  >
    {status === 'generating' ? 'Generating…' : 'Generate'}
  </button>
</div>
