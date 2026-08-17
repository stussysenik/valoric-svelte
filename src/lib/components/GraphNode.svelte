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
    screen: '#5C7CFF',
    stack: '#14AE5C',
    text: '#8C8C8C',
    button: '#FFB800',
    input: '#0D82F5',
    grid: '#9C27B0',
    image: '#FF6B6B',
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<div
  class="graph-node"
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
  <div class="node-header">
    <span class="node-kind">{node.kind}</span>
  </div>
  <div class="node-label">{node.label}</div>
</div>

<svelte:window onmousemove={handleMouseMove} onmouseup={handleMouseUp} />

<style>
  .graph-node {
    position: absolute;
    background: #FFFFFF;
    border: 2px solid #E0E0E0;
    border-left: 4px solid var(--kind-color, #8C8C8C);
    border-radius: 8px;
    padding: 0.625rem 0.875rem;
    cursor: grab;
    transition: box-shadow 150ms ease, border-color 150ms ease;
    user-select: none;
  }

  .graph-node:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  .graph-node:active {
    cursor: grabbing;
  }

  .graph-node.selected {
    border-color: #5C7CFF;
    box-shadow: 0 0 0 3px rgba(92, 124, 255, 0.15);
  }

  .node-header {
    display: flex;
    align-items: center;
    margin-bottom: 0.25rem;
  }

  .node-kind {
    font-size: 0.625rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--kind-color, #8C8C8C);
  }

  .node-label {
    font-size: 0.8125rem;
    font-weight: 500;
    color: #141414;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
