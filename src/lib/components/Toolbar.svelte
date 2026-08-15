<script lang="ts">
  import { viewMode, designMode } from '$stores/mode.js'
  import { undo, redo, clear, canUndo, canRedo } from '$stores/history.js'
  import { document as docStore } from '$stores/document.js'
  import { get } from 'svelte/store'
  import { counterTemplate } from '$templates/counter.js'
  import { todoTemplate } from '$templates/todo.js'
  import { surfaceTemplate } from '$templates/surface.js'
  import { exportDocument, exportHtml, importFromFile } from '$core/io.js'
  import { history } from '$stores/history.js'

  function setViewMode(mode: 'visual' | 'code' | '3d') {
    viewMode.set(mode)
  }

  function setDesignMode(mode: 'design' | 'logic' | 'motion') {
    designMode.set(mode)
  }

  function handleUndo() {
    undo()
  }

  function handleRedo() {
    redo()
  }

  function handleReset() {
    docStore.reset()
    clear()
  }

  function loadCounter() {
    docStore.set(counterTemplate())
    clear()
  }

  function loadTodo() {
    docStore.set(todoTemplate())
    clear()
  }

  function loadSurface() {
    docStore.set(surfaceTemplate())
    clear()
    viewMode.set('3d')
  }

  function handleExportJson() {
    exportDocument(docStore.get())
  }

  function handleExportHtml() {
    const state = get(history)
    exportHtml(docStore.get().root, state)
  }

  async function handleImport(e: Event) {
    const input = e.target as HTMLInputElement
    const file = input.files?.[0]
    if (!file) return
    const result = await importFromFile(file)
    if (result.ok && result.app) {
      docStore.set(result.app)
      clear()
    } else {
      alert(`Import failed: ${result.error}`)
    }
    input.value = ''
  }

  // Trigger the hidden file input.
  function triggerImport() {
    globalThis.document.getElementById('file-input')?.click()
  }
</script>

<div class="toolbar">
  <div class="toolbar-left">
    <span class="brand">Valoric</span>
    <span class="divider">|</span>
    <button class:active={$viewMode === 'visual'} onclick={() => setViewMode('visual')}>
      Visual
    </button>
    <button class:active={$viewMode === 'code'} onclick={() => setViewMode('code')}>
      Code
    </button>
    <button class:active={$viewMode === '3d'} onclick={() => setViewMode('3d')}>
      3D
    </button>
  </div>
  <div class="toolbar-center">
    <button class:active={$designMode === 'design'} onclick={() => setDesignMode('design')}>
      Design
    </button>
    <button class:active={$designMode === 'logic'} onclick={() => setDesignMode('logic')}>
      Logic
    </button>
    <button class:active={$designMode === 'motion'} onclick={() => setDesignMode('motion')}>
      Motion
    </button>
  </div>
  <div class="toolbar-right">
    <button onclick={handleUndo} disabled={!$canUndo}>↶</button>
    <button onclick={handleRedo} disabled={!$canRedo}>↷</button>
    <span class="divider">|</span>
    <button onclick={loadCounter}>Counter</button>
    <button onclick={loadTodo}>Todo</button>
    <button onclick={loadSurface}>Surface</button>
    <span class="divider">|</span>
    <button onclick={handleExportJson}>⬇ JSON</button>
    <button onclick={handleExportHtml}>⬇ HTML</button>
    <button onclick={triggerImport}>⬆ Import</button>
    <input id="file-input" type="file" accept=".valoric.json,.json" onchange={handleImport} style="display: none" />
    <span class="divider">|</span>
    <button onclick={handleReset}>Reset</button>
  </div>
</div>

<style>
  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem;
    height: 40px;
    background: #FFFFFF;
    border-bottom: 1px solid #E0E0E0;
    font-size: 0.875rem;
    color: #575757;
    flex-shrink: 0;
  }

  .toolbar-left,
  .toolbar-center,
  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .brand {
    font-weight: 600;
    color: #141414;
    margin-right: 0.5rem;
  }

  .divider {
    color: #CFCFCF;
    margin: 0 0.5rem;
  }

  button {
    padding: 0.25rem 0.5rem;
    font-size: 0.875rem;
    color: #575757;
    background: transparent;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  button:hover:not(:disabled) {
    background: #F5F5F5;
    color: #141414;
  }

  button.active {
    background: #EDF5FF;
    color: #0D82F5;
    font-weight: 500;
  }

  button:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
</style>
