<script lang="ts">
  import Toolbar from '$components/Toolbar.svelte'
  import Canvas from '$components/Canvas.svelte'
  import PropertyPanel from '$components/PropertyPanel.svelte'
  import PromptPanel from '$components/PromptPanel.svelte'
  import ThreeViewport from '$components/ThreeViewport.svelte'
  import BlenderPanel from '$components/BlenderPanel.svelte'
  import { selection } from '$stores/selection.js'
  import { history } from '$stores/history.js'
  import { is3d } from '$stores/mode.js'
  import type { ActionData } from '$core/ir.js'

  function handleAction(action: unknown, _nodeId: string) {
    const a = action as ActionData
    if (a.t === 'AIncr') {
      const current = $history.cells[a.cell]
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
      const current = $history.cells[a.path.root]
      if (current?.t === 'VBool') {
        history.dispatch('pointer', { action: a, cell: a.path.root, to: { t: 'VBool', b: !current.b } })
      }
    } else if (a.t === 'AAppend') {
      const list = $history.cells[a.list]
      if (list?.t === 'VList') {
        const newItem = { t: 'VRec' as const, fields: { text: { t: 'VStr' as const, s: 'New item' }, done: { t: 'VBool' as const, b: false } } }
        history.dispatch('pointer', { action: a, cell: a.list, to: { t: 'VList', of: list.of, items: [...list.items, newItem] } })
      }
    }
  }
</script>

<div class="editor-layout">
  <PromptPanel />
  <Toolbar />
  <div class="editor-main">
    {#if $is3d}
      <ThreeViewport />
    {:else}
      <Canvas onAction={handleAction} />
    {/if}
    <PropertyPanel selectedId={$selection} />
  </div>
  <BlenderPanel />
</div>

<style>
  .editor-layout {
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
  }

  .editor-main {
    display: flex;
    flex: 1;
    overflow: hidden;
  }
</style>
