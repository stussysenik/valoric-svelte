<script lang="ts">
  import NodeGraphCanvas from '$lib/components/NodeGraphCanvas.svelte'

  let { mode } = $props<{
    mode: 'canvas' | 'code'
  }>()

  const sampleIR = `// IR output appears here
// The code view shows the intermediate representation
// that compiles to Svelte or HTML

{
  "nodes": [
    { "id": "screen", "type": "screen", "label": "Landing Page" },
    { "id": "stack", "type": "stack", "label": "Header" },
    { "id": "text", "type": "text", "label": "Hero Title" }
  ],
  "edges": [
    { "from": "screen", "to": "stack" },
    { "from": "screen", "to": "text" }
  ]
}`
</script>

<!-- Canvas area -->
<div class="flex-1 bg-paper-20 flex items-center justify-center">
  {#if mode === 'canvas'}
    <NodeGraphCanvas />
  {:else}
    <div class="w-100 h-100 pa3">
      <pre class="bg-ink-100 white pa3 br2 f6 overflow-auto h-100 mono">{sampleIR}</pre>
    </div>
  {/if}
</div>
