<script lang="ts">
  import { document } from '$stores/document.js'
  import { history } from '$stores/history.js'
  import { selection } from '$stores/selection.js'
  import { emitNode } from '$core/emit.js'
  import { isCode } from '$stores/mode.js'
  import Node from './TreeNode.svelte'
  import CodeEditor from './CodeEditor.svelte'
  import { serializeApp } from '$core/serialize.js'
  import { parseApp } from '$core/parse.js'
  import { currentMesh } from '$stores/mesh.js'
  import ThreeViewport from './ThreeViewport.svelte'

  let { onAction } = $props<{
    onAction?: (action: unknown, nodeId: string) => void
  }>()

  const rendered = $derived(emitNode($document.root, $history, $selection, 'root'))

  function handleSelect(id: string) {
    selection.set(id)
  }

  function handleNodeClick(nodeId: string, action: unknown) {
    if (action && onAction) {
      onAction(action, nodeId)
    }
  }

  const irSource = $derived(serializeApp($document))
</script>

{#if $currentMesh.mesh}
  <div class="canvas-3d">
    <ThreeViewport />
  </div>
{:else if $isCode}
  <CodeEditor source={irSource} onChange={(value: string) => {
    const parsed = parseApp(value)
    if (parsed.ok) document.set(parsed.value)
  }} />
{:else}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div class="canvas" role="button" tabindex="0" onclick={() => selection.set(null)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') selection.set(null) }}>
    <div class="canvas-inner">
      <Node node={rendered} onSelect={handleSelect} selectedId={$selection} nodeId="root" />
    </div>
  </div>
{/if}

<style>
  .canvas {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    min-height: 100vh;
    background-color: #F5F5F5;
    background-image: radial-gradient(circle, #E0E0E0 1px, transparent 1px);
    background-size: 24px 24px;
    overflow: auto;
  }

  .canvas-inner {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 80vh;
    padding: 2rem;
  }

  .canvas-3d {
    width: 100%;
    height: 100%;
    min-height: 100vh;
  }
</style>
