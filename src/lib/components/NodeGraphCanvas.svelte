<script lang="ts">
  import { onMount, onDestroy } from 'svelte'
  import { camera, cameraTransform, screenToCanvas, MIN_ZOOM, MAX_ZOOM } from '$stores/camera.js'
  import { nodeGraph, selectedNodeId, type GraphNode as GraphNodeData } from '$stores/nodes.js'
  import { selection } from '$stores/selection.js'
  import GraphNode from './GraphNode.svelte'
  import NodeEdge from './NodeEdge.svelte'

  let surface: HTMLDivElement
  let panning = false
  let lastX = 0
  let lastY = 0
  let connectMode = false
  let connectFrom: string | null = null

  function handleWheel(e: WheelEvent) {
    e.preventDefault()
    const rect = surface.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const dz = -e.deltaY * 0.001
    camera.zoom(dz, sx, sy)
  }

  function handleMouseDown(e: MouseEvent) {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      panning = true
      lastX = e.clientX
      lastY = e.clientY
      e.preventDefault()
    }
  }

  function handleMouseMove(e: MouseEvent) {
    if (panning) {
      camera.pan(e.clientX - lastX, e.clientY - lastY)
      lastX = e.clientX
      lastY = e.clientY
    }
  }

  function handleMouseUp() {
    panning = false
  }

  function handleCanvasClick(e: MouseEvent) {
    if (e.target === surface) {
      nodeGraph.selectNode(null)
      selection.set(null)
    }
  }

  function handleNodeMove(id: string, x: number, y: number) {
    nodeGraph.moveNode(id, x, y)
  }

  function handleNodeSelect(id: string) {
    if (connectMode) {
      if (connectFrom === null) {
        connectFrom = id
        nodeGraph.selectNode(id)
      } else if (connectFrom !== id) {
        nodeGraph.addEdge(connectFrom, id)
        connectFrom = null
        nodeGraph.selectNode(null)
      }
    } else {
      nodeGraph.selectNode(id)
      selection.set(id)
    }
  }

  function toggleConnectMode() {
    connectMode = !connectMode
    connectFrom = null
    nodeGraph.selectNode(null)
  }

  // Zoom to fit on mount
  onMount(() => {
    // Add some demo nodes if empty
    if (Object.keys($nodeGraph.nodes).length === 0) {
      nodeGraph.addNode('screen', 100, 80, 'Landing Page')
      nodeGraph.addNode('stack', 100, 220, 'Header')
      nodeGraph.addNode('text', 320, 220, 'Hero Title')
      nodeGraph.addNode('button', 320, 340, 'CTA Button')
    }
  })
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div
  bind:this={surface}
  class="node-graph-canvas"
  onwheel={handleWheel}
  onmousedown={handleMouseDown}
  onmousemove={handleMouseMove}
  onmouseup={handleMouseUp}
  onmouseleave={handleMouseUp}
  onclick={handleCanvasClick}
  role="application"
  aria-label="Node graph canvas"
  tabindex="-1"
>
  <div class="canvas-layer" style:transform={$cameraTransform}>
    <!-- Grid background -->
    <div class="grid-bg"></div>

    <!-- Edges -->
    {#each Object.values($nodeGraph.edges) as edge (edge.id)}
      {@const fromNode = $nodeGraph.nodes[edge.from]}
      {@const toNode = $nodeGraph.nodes[edge.to]}
      {#if fromNode && toNode}
        <NodeEdge from={fromNode} to={toNode} />
      {/if}
    {/each}

    <!-- Nodes -->
    {#each Object.values($nodeGraph.nodes) as node (node.id)}
      <GraphNode
        {node}
        onMove={(x, y) => handleNodeMove(node.id, x, y)}
        onSelect={() => handleNodeSelect(node.id)}
      />
    {/each}
  </div>

  <!-- Zoom controls -->
  <div class="zoom-controls">
    <button class:active={connectMode} onclick={toggleConnectMode} aria-label="Connect nodes" title="Connect: click two nodes">⟶</button>
    <button onclick={() => nodeGraph.autoLayout()} aria-label="Auto layout">⬡</button>
    <button onclick={() => camera.zoom(0.2)} aria-label="Zoom in">+</button>
    <button onclick={() => camera.zoom(-0.2)} aria-label="Zoom out">−</button>
    <button onclick={() => camera.reset()} aria-label="Reset view">⟲</button>
  </div>

  <!-- Connect mode hint -->
  {#if connectMode}
    <div class="connect-hint">
      {#if connectFrom}
        Click another node to connect
      {:else}
        Click a source node
      {/if}
    </div>
  {/if}
</div>

<style>
  .node-graph-canvas {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #F5F5F5;
    cursor: grab;
    user-select: none;
  }

  .node-graph-canvas:active {
    cursor: grabbing;
  }

  .canvas-layer {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    transform-origin: 0 0;
    will-change: transform;
  }

  .grid-bg {
    position: absolute;
    top: -2000px;
    left: -2000px;
    width: 4000px;
    height: 4000px;
    background-image: radial-gradient(circle, #D0D0D0 1px, transparent 1px);
    background-size: 24px 24px;
    pointer-events: none;
  }

  .zoom-controls {
    position: absolute;
    bottom: 1rem;
    right: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .zoom-controls button {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    color: #575757;
    background: #FFFFFF;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .zoom-controls button:hover {
    background: #F5F5F5;
    border-color: #CFCFCF;
  }

  .zoom-controls button.active {
    background: #EDF5FF;
    color: #5C7CFF;
    border-color: #5C7CFF;
  }

  .connect-hint {
    position: absolute;
    top: 1rem;
    left: 50%;
    transform: translateX(-50%);
    padding: 0.5rem 1rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #5C7CFF;
    background: #EDF5FF;
    border-radius: 999px;
    pointer-events: none;
  }
</style>
