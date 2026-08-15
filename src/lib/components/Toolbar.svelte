<script lang="ts">
  import { viewMode, designMode, isCode } from '$stores/mode.js'
  import { history } from '$stores/history.js'
  import { document } from '$stores/document.js'
  import { counterTemplate } from '$templates/counter.js'
  import { todoTemplate } from '$templates/todo.js'

  function setViewMode(mode: 'visual' | 'code') {
    viewMode.set(mode)
  }

  function setDesignMode(mode: 'design' | 'logic' | 'motion') {
    designMode.set(mode)
  }

  function handleUndo() {
    history.undo()
  }

  function handleRedo() {
    history.redo()
  }

  function handleReset() {
    document.reset()
    history.clear()
  }

  function loadCounter() {
    document.set(counterTemplate())
    history.clear()
  }

  function loadTodo() {
    document.set(todoTemplate())
    history.clear()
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
    <button onclick={handleUndo} disabled={!$history.canUndo}>↶</button>
    <button onclick={handleRedo} disabled={!$history.canRedo}>↷</button>
    <span class="divider">|</span>
    <button onclick={loadCounter}>Counter</button>
    <button onclick={loadTodo}>Todo</button>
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
