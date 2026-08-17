<script lang="ts">
  import Toolbar from '$lib/components/Toolbar.svelte'
  import Canvas from '$lib/components/Canvas.svelte'
  import PropertyPanel from '$lib/components/PropertyPanel.svelte'
  import PromptPanel from '$lib/components/PromptPanel.svelte'
  import { router } from '$lib/router.js'
  import { document } from '$lib/stores/document.js'
  import { editorMode, setEditorMode, type EditorViewMode } from '$lib/stores/view-system.js'

  let activeMode = $derived($editorMode)
  let saved = $state(false)

  function handleModeChange(newMode: EditorViewMode) {
    setEditorMode(newMode)
  }

  function save() {
    saved = true
    setTimeout(() => saved = false, 1200)
  }
</script>

<div class="flex flex-column h-100">
  <Toolbar
    name="Marketing Landing Page"
    status="draft"
    mode={activeMode}
    onSave={save}
    onMode={handleModeChange}
    onBack={() => router.navigate('dashboard')}
  />

  <div class="flex flex-1 overflow-hidden">
    <!-- Main canvas / code / graph / IR -->
    <div class="flex-1 flex flex-column overflow-hidden">
      <Canvas mode={activeMode} />
    </div>

    <!-- Right panel: properties + prompt (visible on desktop) -->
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
  <div class="fixed bottom-4 right-4 bg-green-600 white pa2 br2 f7 shadow-lg z-50">
    Saved to Local Ledger ✓
  </div>
{/if}
