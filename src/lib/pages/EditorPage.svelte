<script lang="ts">
  import Toolbar from '$lib/components/Toolbar.svelte'
  import Canvas from '$lib/components/Canvas.svelte'
  import PropertyPanel from '$lib/components/PropertyPanel.svelte'
  import PromptPanel from '$lib/components/PromptPanel.svelte'
  import { router } from '$lib/router.js'
  import { document } from '$lib/stores/document.js'

  let mode = $state<'canvas' | 'code'>('canvas')
  let saved = $state(false)

  function toggleMode() {
    mode = mode === 'canvas' ? 'code' : 'canvas'
  }

  function save() {
    // Already auto-persisted to localStorage on every edit.
    // This is just visual feedback.
    saved = true
    setTimeout(() => saved = false, 1200)
  }
</script>

<div class="flex flex-column h-100">
  <Toolbar
    name="Untitled"
    status="draft"
    mode={mode}
    onSave={save}
    onMode={toggleMode}
    onBack={() => router.navigate('dashboard')}
  />

  <div class="flex flex-1 overflow-hidden">
    <!-- Main canvas / preview -->
    <div class="flex-1 flex flex-column">
      <Canvas mode={mode} />
    </div>

    <!-- Right panel: properties + prompt -->
    <div class="dn db-l w-50 border-left border-paper-30 bg-white flex flex-column">
      <div class="flex-1 overflow-auto">
        <PropertyPanel />
      </div>
      <div class="border-top border-paper-30">
        <PromptPanel />
      </div>
    </div>
  </div>
</div>

{#if saved}
  <div class="fixed bottom-4 right-4 bg-green-600 white pa2 br2 f7 shadow-lg">
    Saved ✓
  </div>
{/if}
