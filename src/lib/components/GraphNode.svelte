<script lang="ts">
  import type { GraphNode } from '$stores/nodes.js'

  let { node, onMove, onSelect } = $props<{
    node: GraphNode
    onMove: (x: number, y: number) => void
    onSelect: () => void
  }>()

  let dragging = false
  let dragStartX = 0
  let dragStartY = 0
  let nodeStartX = 0
  let nodeStartY = 0

  function handleMouseDown(e: MouseEvent) {
    e.stopPropagation()
    dragging = true
    dragStartX = e.clientX
    dragStartY = e.clientY
    nodeStartX = node.x
    nodeStartY = node.y
    onSelect()
  }

  function handleMouseMove(e: MouseEvent) {
    if (!dragging) return
    const dx = e.clientX - dragStartX
    const dy = e.clientY - dragStartY
    onMove(nodeStartX + dx, nodeStartY + dy)
  }

  function handleMouseUp() {
    dragging = false
  }

  const kindColors: Record<string, string> = {
    screen: '#0D82F5',
    stack: '#14AE5C',
    text: '#8C8C8C',
    button: '#E8A200',
    input: '#0D82F5',
    grid: '#9C27B0',
    image: '#E5484D',
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<div
  class="graph-node absolute bg-white br3 pa2 pointer"
  class:selected={node.selected}
  style:left="{node.x}px"
  style:top="{node.y}px"
  style:width="{node.w}px"
  style:--kind-color={kindColors[node.kind] || '#8C8C8C'}
  onmousedown={handleMouseDown}
  onclick={(e) => { e.stopPropagation(); onSelect(); }}
  role="button"
  tabindex="0"
>
  <div class="flex items-center mb1">
    <span class="f7 fw6 ttc" style:color="var(--kind-color, #8C8C8C)">{node.kind}</span>
  </div>
  <div class="f6 fw5 ink-100 truncate">{node.label}</div>
</div>

<svelte:window onmousemove={handleMouseMove} onmouseup={handleMouseUp} />

<style>
  .graph-node {
    border: 2px solid #E0E0E0;
    border-left: 4px solid var(--kind-color, #8C8C8C);
    transition: box-shadow 150ms ease, border-color 150ms ease;
    user-select: none;
    cursor: grab;
  }
  .graph-node:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }
  .graph-node:active {
    cursor: grabbing;
  }
  .graph-node.selected {
    border-color: #0D82F5;
    box-shadow: 0 0 0 3px rgba(13, 130, 245, 0.15);
  }
</style>
