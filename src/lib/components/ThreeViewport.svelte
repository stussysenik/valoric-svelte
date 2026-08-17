<script lang="ts">
  // ThreeViewport — renders the IR scene graph using Three.js.
  // The IR is the source of truth; this component renders the 3D projection.
  // Three.js scene is built from the SceneGraph produced by emitScene().

  import { onMount, onDestroy } from 'svelte'
  import { document } from '$stores/document.js'
  import { history } from '$stores/history.js'
  import { emitScene } from '$lib/three/emit.js'
  import { initThreeScene, type ThreeRenderer } from '$lib/three/render.js'

  let container: HTMLDivElement
  let renderer: ThreeRenderer | null = null

  // Re-render whenever the document changes
  $: if (renderer && $document) {
    const scene = emitScene($document, $history)
    renderer.render(scene)
  }

  onMount(() => {
    if (container) {
      renderer = initThreeScene(container)
      const scene = emitScene($document, $history)
      renderer.render(scene)
    }
  })

  onDestroy(() => {
    renderer?.dispose()
  })
</script>

<div bind:this={container} class="three-viewport w-100 h-100 min-h4 bg-ink-100 br2 overflow-hidden"></div>
