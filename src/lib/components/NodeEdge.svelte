<script lang="ts">
  import type { GraphNode } from '$stores/nodes.js'

  let { from, to } = $props<{
    from: GraphNode
    to: GraphNode
  }>()

  // Calculate edge path between node centers
  const fromX = $derived(from.x + from.w / 2)
  const fromY = $derived(from.y + from.h)
  const toX = $derived(to.x + to.w / 2)
  const toY = $derived(to.y)

  // Curved path using cubic bezier
  const midY = $derived((fromY + toY) / 2)
  const path = $derived(`M ${fromX} ${fromY} C ${fromX} ${midY}, ${toX} ${midY}, ${toX} ${toY}`)
</script>

<svg class="edge-layer absolute top-0 left-0 w-100 h-100 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
  <path d={path} class="edge-path" fill="none" />
  <circle cx={toX} cy={toY} r="4" class="edge-dot" />
</svg>

<style>
  .edge-layer {
    overflow: visible;
  }
  .edge-path {
    stroke: #CFCFCF;
    stroke-width: 2;
  }
  .edge-dot {
    fill: #0D82F5;
  }
</style>
