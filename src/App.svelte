<script lang="ts">
  import Toolbar from '$components/Toolbar.svelte'
  import Canvas from '$components/Canvas.svelte'
  import PropertyPanel from '$components/PropertyPanel.svelte'
  import PromptPanel from '$components/PromptPanel.svelte'
  import { selection } from '$stores/selection.js'
  import { history } from '$stores/history.js'
  import type { ActionData } from '$core/ir.js'

  function handleAction(action: unknown, _nodeId: string) {
    const a = action as ActionData
    if (a.t === 'AIncr') {
      const current = history.state.cells[a.cell]
      if (current?.t === 'VInt') {
        history.dispatch('pointer', {
          action: a,
          cell: a.cell,
          from: current.i,
          to: current.i + 1,
        })
      }
    } else if (a.t === 'ASet') {
      history.dispatch('pointer', { action: a, cell: a.cell, to: a.to })
    } else if (a.t === 'AToggle') {
      const current = history.state.cells[a.path.root]
      if (current?.t === 'VBool') {
        history.dispatch('pointer', { action: a, cell: a.path.root, to: { t: 'VBool', b: !current.b } })
      }
    } else if (a.t === 'AAppend') {
      const list = history.state.cells[a.list]
      if (list?.t === 'VList') {
        // For demo: append a simple record
        const newItem = { t: 'VRec' as const, fields: { text: { t: 'VStr' as const, s: 'New item' }, done: { t: 'VBool' as const, b: false } } }
        history.dispatch('pointer', { action: a, cell: a.list, to: { t: 'VList', of: list.of, items: [...list.items, newItem] } })
      }
    }
  }
</script>

<div class="app">
  <PromptPanel />
  <Toolbar />
  <div class="main">
    <Canvas onAction={handleAction} />
    <PropertyPanel selectedId={$selection} />
  </div>
</div>

<style>
  :global(*) {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  :global(body) {
    font-family: 'SF Pro Text', system-ui, -apple-system, sans-serif;
    font-size: 16px;
    color: #141414;
    background: #F5F5F5;
    -webkit-font-smoothing: antialiased;
  }

  :global(button) {
    font-family: inherit;
  }

  .app {
    display: flex;
    flex-direction: column;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .main {
    display: flex;
    flex: 1;
    overflow: hidden;
  }
</style>
