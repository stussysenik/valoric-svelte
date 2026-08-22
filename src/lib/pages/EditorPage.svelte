<script lang="ts">
  import Toolbar from '$lib/components/Toolbar.svelte'
  import Canvas from '$lib/components/Canvas.svelte'
  import PropertyPanel from '$lib/components/PropertyPanel.svelte'
  import PromptPanel from '$lib/components/PromptPanel.svelte'
  import { router } from '$lib/router.js'
  import { document } from '$lib/stores/document.js'
  import { editorMode, setEditorMode, type EditorViewMode } from '$lib/stores/view-system.js'
  import { status, STATUS_FLOW, nextActionLabel, canAdvance, canGoBack } from '$lib/stores/status.js'
  import { assetGraph } from '$lib/stores/asset-graph.js'
  import { pushToast } from '$lib/stores/ui-store.js'
  import { exportHtml, exportDocument } from '$core/io.js'
  import ActivityPanel from '$lib/components/ActivityPanel.svelte'

  let activeMode = $derived($editorMode)
  let saved = $state(false)
  let showExport = $state(false)
  let panelOpen = $state(false)

  // Panel visibility: persistent column on large (≥1024px), slide-out drawer below.
  let panelClass = $derived(
    panelOpen
      ? 'bg-white flex flex-column bl b--paper-30 db fixed top-0 right-0 bottom-0 z-40 shadow-3'
      : 'bg-white flex flex-column bl b--paper-30 dn l:db'
  )

  function handleModeChange(newMode: EditorViewMode) {
    setEditorMode(newMode)
  }

  function save() {
    saved = true
    setTimeout(() => saved = false, 1200)
  }

  function advanceStatus() {
    const next = STATUS_FLOW[$status].next
    if (next === 'review') status.submit()
    else if (next === 'approved') status.approve()
    else if (next === 'shipped') status.ship()
    pushToast(`Status: ${STATUS_FLOW[$status].label}`, 'success')
  }

  function revertStatus() {
    const prev = STATUS_FLOW[$status].prev
    if (prev === 'review') status.submit()
    else if (prev === 'draft') status.reject()
    else if (prev === 'approved') status.approve()
    pushToast(`Status: ${STATUS_FLOW[$status].label}`, 'info')
  }

  function handleExportHtml() {
    exportHtml($document.root, null)
    showExport = false
    pushToast('HTML exported', 'success')
  }

  function handleExportJson() {
    exportDocument($document)
    showExport = false
    pushToast('IR document exported', 'success')
  }
</script>

<div class="flex flex-column h-100">
  <Toolbar
    name="Marketing Landing Page"
    status={$status}
    mode={activeMode}
    onSave={save}
    onMode={handleModeChange}
    onBack={() => router.navigate('dashboard')}
  />

  <!-- Approval workflow bar -->
  <div class="bg-white bb b--paper-30 pa2 l:ph3 flex items-center justify-between flex-wrap gap2">
    <div class="flex items-center gap2 flex-wrap">
      {#each Object.entries(STATUS_FLOW) as [key, info], i}
        <div class="flex items-center gap1">
          <span
            class="pa1 ph2 br1 f7 fw6"
            class:bg-blue-10={$status === key && key === 'draft'}
            class:bg-amber-10={$status === key && key === 'review'}
            class:bg-green-10={$status === key && key === 'approved'}
            class:bg-purple-10={$status === key && key === 'shipped'}
            class:blue-70={$status === key && key === 'draft'}
            class:amber-700={$status === key && key === 'review'}
            class:green-70={$status === key && key === 'approved'}
            class:purple-700={$status === key && key === 'shipped'}
            class:ink-40={$status !== key}
          >
            {info.label}
          </span>
          {#if i < Object.keys(STATUS_FLOW).length - 1}
            <span class="ink-30 f7">→</span>
          {/if}
        </div>
      {/each}
    </div>
    <div class="flex items-center gap2">
      {#if $canGoBack}
        <button class="bg-paper-20 pa1 ph2 br1 f7 pointer hover-bg-paper-30 transition-all" onclick={revertStatus}>← Back</button>
      {/if}
      {#if $canAdvance}
        <button class="bg-blue-60 white pa1 ph2 br1 f7 fw6 pointer hover-bg-blue-70 transition-all" onclick={advanceStatus}>
          {$nextActionLabel}
        </button>
      {/if}
      <button class="bg-paper-20 pa1 ph2 br1 f7 pointer relative hover-bg-paper-30 transition-all" onclick={() => showExport = !showExport}>
        Export
      </button>
      <!-- Panel toggle: visible only below large breakpoint -->
      <button
        class="l:dn bg-paper-20 pa1 ph2 br1 f7 pointer hover-bg-paper-30 transition-all"
        onclick={() => panelOpen = !panelOpen}
        aria-label="Toggle editor panel"
      >
        {panelOpen ? 'Close panel' : 'Properties'}
      </button>
      {#if showExport}
        <div class="absolute l:right-3 right-0 top-100 bg-white br2 ba b--paper-30 shadow-3 z-50 pa2 flex flex-column" style="min-width:160px">
          <button class="tl pa2 f7 bg-transparent bn pointer hover-bg-paper-20 br1 transition-all" onclick={handleExportHtml}>Export HTML</button>
          <button class="tl pa2 f7 bg-transparent bn pointer hover-bg-paper-20 br1 transition-all" onclick={handleExportJson}>Export IR JSON</button>
        </div>
      {/if}
    </div>
  </div>

  <div class="flex flex-1 overflow-hidden relative">
    <div class="flex-1 flex flex-column overflow-hidden">
      <Canvas mode={activeMode} />
    </div>

    <!-- Overlay scrim for mobile drawer -->
    {#if panelOpen}
      <button
        class="l:dn fixed top-0 left-0 right-0 bottom-0 bg-black-50 z-30 bn"
        onclick={() => panelOpen = false}
        aria-label="Close panel"
      ></button>
    {/if}

    <!-- Side panel: persistent column on large, slide-out drawer below -->
    <aside class={panelClass} style="width:320px;max-width:85vw;">
      <div class="flex-1 overflow-auto">
        <PropertyPanel />
      </div>
      <div class="bt b--paper-30">
        <PromptPanel />
      </div>
      <div class="bt b--paper-30 flex-shrink-0" style="max-height:200px;overflow:auto;">
        <ActivityPanel />
      </div>
    </aside>
  </div>
</div>

{#if saved}
  <div class="fixed bottom-4 right-4 bg-green-600 white pa2 br2 f7 shadow-3 z-50">
    Saved to Local Ledger ✓
  </div>
{/if}
