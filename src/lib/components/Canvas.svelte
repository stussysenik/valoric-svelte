<script lang="ts">
  import { document } from '$lib/stores/document.js'
  import { selection } from '$lib/stores/selection.js'
  import { theme } from '$lib/stores/theme.js'
  import { camera, cameraTransform, screenToCanvas } from '$stores/camera.js'
  import { serializeApp } from '$core/serialize.js'
  import { emitHtml } from '$core/emit-html.js'
  import { emitSvelteSource } from '$core/emit-svelte.js'
  import { addNode, removeNode, findNode, moveToParent } from '$core/edit.js'
  import { irToGraph } from '$core/ir-to-graph.js'
  import { autoLayout } from '$stores/nodes.js'
  import type { NodeKind } from '$core/ir.js'
  import type { NodeGraph } from '$stores/nodes.js'
  import type { EditorViewMode } from '$stores/view-system.js'
  import { record } from '$lib/stores/log.js'

  let { mode = 'visual' } = $props<{ mode: EditorViewMode }>()

  let copied = $state(false)

  // --- Node positions: visual-only overlay (NOT IR truth) keyed by stable id.
  // Because irToGraph now projects ChildEntry.id verbatim, these survive
  // structural IR edits and only change on drag / auto-layout.
  let positions = $state<Record<string, { x: number; y: number }>>({})

  // --- Graph view-model: derived from the IR, with the positions overlay merged in.
  let graph = $derived.by((): NodeGraph => {
    const g = irToGraph($document)
    for (const id in g.nodes) {
      const node = g.nodes[id]
      const p = positions[id]
      if (node && p) g.nodes[id] = { ...node, x: p.x, y: p.y }
    }
    return g
  })

  // --- Connect-mode: click a parent node, then a child node → edge (re-parent).
  let connectMode = $state(false)
  let connectFrom = $state<string | null>(null)

  // --- Edge selection (separate from node selection).
  let edgeSel = $state<string | null>(null)

  // --- Node drag state ---
  let dragging = $state(false)
  let dragId = $state<string | null>(null)
  let dragStartX = $state(0)
  let dragStartY = $state(0)
  let nodeStartX = $state(0)
  let nodeStartY = $state(0)

  // --- Pan state ---
  let panning = $state(false)
  let panStartX = $state(0)
  let panStartY = $state(0)

  // --- Palette drag→drop state ---
  let dragKind = $state<string | null>(null)
  let dropPreview = $state<{ x: number; y: number } | null>(null)

  // ---------------------------------------------------------------------------
  // Selection
  // ---------------------------------------------------------------------------
  function select(id: string) {
    selection.set(id)
  }
  function deselect() {
    selection.set(null)
    edgeSel = null
  }

  // ---------------------------------------------------------------------------
  // Add / delete
  // ---------------------------------------------------------------------------
  function handleAddNode(kind: string) {
    let addedId: string | null = null
    document.update((app) => {
      const before = app.root.t === 'NScreen' ? app.root.kids.length : -1
      const next = addNode(app, kind, 200, 200)
      if (next.root.t === 'NScreen' && next.root.kids.length > before) {
        addedId = next.root.kids[next.root.kids.length - 1]!.id
      }
      return next
    })
    if (addedId) selection.set(addedId)
  }

  function handleDelete() {
    // Selected edge → detach its child back to the screen root (tree-preserving).
    if (edgeSel) {
      const edge = graph.edges[edgeSel]
      if (edge) {
        document.update((app) => moveToParent(app, edge.to, 'root'))
        record('edit', edge.to, 'Detached node')
        edgeSel = null
      }
      return
    }
    if ($selection) {
      const id = $selection
      const node = findNode($document.root, id)
      document.update((app) => removeNode(app, id))
      selection.set(null)
      record('remove', id, `Removed a ${node ? friendlyKind(node.t) : 'node'}`)
    }
  }

  function handleKeyDown(e: KeyboardEvent) {
    if ((e.key === 'Delete' || e.key === 'Backspace') && ($selection || edgeSel)) {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      e.preventDefault()
      handleDelete()
    }
  }

  // ---------------------------------------------------------------------------
  // Node pointer interaction (drag vs. connect-mode)
  // ---------------------------------------------------------------------------
  function onNodeMouseDown(e: MouseEvent, id: string) {
    if (connectMode) {
      e.stopPropagation()
      if (connectFrom === null) {
        connectFrom = id
        selection.set(id)
      } else if (connectFrom !== id) {
        // Edge = parent→child: re-parent the target under the source, IR-true.
        const parent = connectFrom
        document.update((app) => moveToParent(app, id, parent))
        record('edit', parent, 'Connected nodes')
        connectFrom = null
        selection.set(null)
        connectMode = false
      }
      return
    }
    e.stopPropagation()
    e.preventDefault()
    dragging = true
    dragId = id
    dragStartX = e.clientX
    dragStartY = e.clientY
    const n = graph.nodes[id]
    nodeStartX = n ? n.x : 0
    nodeStartY = n ? n.y : 0
    select(id)
  }

  function onMouseMove(e: MouseEvent) {
    if (!dragging || !dragId) return
    const dx = (e.clientX - dragStartX) / $camera.z
    const dy = (e.clientY - dragStartY) / $camera.z
    positions[dragId] = { x: nodeStartX + dx, y: nodeStartY + dy }
  }

  function onMouseUp() {
    dragging = false
    dragId = null
  }

  // ---------------------------------------------------------------------------
  // Camera: pan + zoom
  // ---------------------------------------------------------------------------
  function handleWheel(e: WheelEvent) {
    e.preventDefault()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const dz = -e.deltaY * 0.001
    camera.zoom(dz, sx, sy)
  }

  function startPan(e: MouseEvent) {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      panning = true
      panStartX = e.clientX
      panStartY = e.clientY
      e.preventDefault()
    }
  }

  function onPanMove(e: MouseEvent) {
    if (panning) {
      camera.pan(e.clientX - panStartX, e.clientY - panStartY)
      panStartX = e.clientX
      panStartY = e.clientY
    }
  }

  function endPan() {
    panning = false
  }

  function handleCanvasClick(e: MouseEvent) {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('canvas-bg')) {
      deselect()
      connectFrom = null
    }
  }

  // ---------------------------------------------------------------------------
  // Palette drag → drop
  // ---------------------------------------------------------------------------
  function onPaletteDragStart(kind: string) {
    dragKind = kind
  }

  function onCanvasDragOver(e: DragEvent) {
    e.preventDefault()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    dropPreview = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top, $camera)
  }

  function onCanvasDrop(e: DragEvent) {
    e.preventDefault()
    if (!dragKind) return
    const kind = dragKind
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const p = screenToCanvas(e.clientX - rect.left, e.clientY - rect.top, $camera)
    dragKind = null
    dropPreview = null
    let addedId: string | null = null
    document.update((app) => {
      const before = app.root.t === 'NScreen' ? app.root.kids.length : -1
      const next = addNode(app, kind, p.x, p.y)
      if (next.root.t === 'NScreen' && next.root.kids.length > before) {
        addedId = next.root.kids[next.root.kids.length - 1]!.id
      }
      return next
    })
    if (addedId) {
      positions[addedId] = { x: p.x, y: p.y }
      selection.set(addedId)
      record('add', addedId, `Added a ${friendlyKind(kind)}`, { after: friendlyKind(kind) })
    }
  }

  function onCanvasDragLeave() {
    dropPreview = null
    dragKind = null
  }

  // ---------------------------------------------------------------------------
  // Connect-mode + auto-layout
  // ---------------------------------------------------------------------------
  function toggleConnectMode() {
    connectMode = !connectMode
    connectFrom = null
    if (!connectMode) selection.set(null)
  }

  function runAutoLayout() {
    const laid = autoLayout(graph)
    const next: Record<string, { x: number; y: number }> = {}
    for (const [id, n] of Object.entries(graph.nodes)) {
      const p = laid.nodes[id]
      next[id] = p ? { x: p.x, y: p.y } : { x: n.x, y: n.y }
    }
    positions = next
    record('move', 'root', 'Auto-layout')
  }

  function selectEdge(id: string) {
    edgeSel = id
    selection.set(null)
  }

  // ---------------------------------------------------------------------------
  // Misc
  // ---------------------------------------------------------------------------
  function friendlyKind(kind: string): string {
    const map: Record<string, string> = {
      NStack: 'Stack', NText: 'Text block', NButton: 'Button',
      NInput: 'Input', NImg: 'Image', NGrid: 'Grid',
    }
    return map[kind] ?? kind.replace('N', '')
  }

  function kindColor(kind: string): string {
    const map: Record<string, string> = {
      screen: '#0D82F5', stack: '#14AE5C', text: '#8C8C8C', button: '#E8A200',
      input: '#0D82F5', grid: '#9C27B0', image: '#E5484D',
    }
    return map[kind] ?? '#8C8C8C'
  }

  let irJson = $derived(serializeApp($document))
  let htmlResult = $derived(emitHtml($document.root, null))
  let svelteCode = $derived(emitSvelteSource($document.root, $theme))

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      copied = true
      setTimeout(() => (copied = false), 1500)
    } catch {
      // clipboard unavailable — ignore
    }
  }

  const nodePalette: { kind: string; label: string; icon: string }[] = [
    { kind: 'NStack', label: 'Stack', icon: '▢' },
    { kind: 'NText', label: 'Text', icon: 'T' },
    { kind: 'NButton', label: 'Button', icon: '◉' },
    { kind: 'NInput', label: 'Input', icon: '▭' },
    { kind: 'NImg', label: 'Image', icon: '🖼' },
    { kind: 'NGrid', label: 'Grid', icon: '⊞' },
  ]
</script>

<svelte:window onkeydown={handleKeyDown} onmousemove={onMouseMove} onmouseup={onMouseUp} />

<div class="flex-1 bg-paper-10 overflow-auto flex flex-column h-100 relative">
  {#if mode === 'visual'}
    <!-- Interactive node-link editor canvas -->
    <div
      class="flex-1 relative overflow-hidden select-none on-wheel={handleWheel}"
      role="application"
      aria-label="Design canvas — drag bricks here"
      onmousedown={(e) => { startPan(e); handleCanvasClick(e); }}
      onmousemove={(e) => { onPanMove(e); }}
      onmouseup={endPan}
      onmouseleave={endPan}
      ondragover={onCanvasDragOver}
      ondrop={onCanvasDrop}
      ondragleave={onCanvasDragLeave}
      style="cursor: {dragging ? 'grabbing' : panning ? 'grabbing' : 'grab'}"
    >
      <!-- Camera-transformed layer -->
      <div class="absolute top-0 left-0 w-full h-full" style:transform={$cameraTransform} style="transform-origin: 0 0;">
        <!-- Grid background -->
        <div class="canvas-bg absolute pointer-events-none" style="top:-5000px;left:-5000px;width:10000px;height:10000px;background-image:radial-gradient(circle, #CFCFCF 1px, transparent 1px);background-size:24px 24px;"></div>

        <!-- Edges (parent→child) as routed beziers -->
        <svg class="absolute pointer-events-none" style="top:-5000px;left:-5000px;width:10000px;height:10000px;overflow:visible" xmlns="http://www.w3.org/2000/svg">
          {#each Object.values(graph.edges) as edge (edge.id)}
            {@const f = graph.nodes[edge.from]}
            {@const t = graph.nodes[edge.to]}
            {#if f && t}
              {@const fx = f.x + f.w / 2}
              {@const fy = f.y + f.h}
              {@const tx = t.x + t.w / 2}
              {@const ty = t.y}
              {@const midY = (fy + ty) / 2}
              {@const d = `M ${fx} ${fy} C ${fx} ${midY}, ${tx} ${midY}, ${tx} ${ty}`}
              <path d={d} class="edge-hit" class:selected={edgeSel === edge.id} onclick={() => selectEdge(edge.id)} />
              <path d={d} class="edge-path" class:selected={edgeSel === edge.id} />
            {/if}
          {/each}
        </svg>

        <!-- Nodes -->
        {#each Object.values(graph.nodes) as node (node.id)}
          <div
            class="absolute pointer-events-auto graph-node"
            class:selected={$selection === node.id}
            class:connect-source={connectFrom === node.id}
            style="left:{node.x}px;top:{node.y}px;width:{node.w}px;min-height:{node.h}px;--kind-color:{kindColor(node.kind)}"
            onmousedown={(e) => onNodeMouseDown(e, node.id)}
            onclick={(e) => { e.stopPropagation(); if (!connectMode) select(node.id) }}
            role="button"
            tabindex="0"
            onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!connectMode) select(node.id) } }}
          >
            <div class="flex items-center justify-between mb1">
              <span class="f7 fw6 ttc" style="color:var(--kind-color)">{node.kind}</span>
              {#if $selection === node.id}
                <button
                  class="br1 bn bg-transparent pointer f7 red-60 hover-bg-red-10 pa1"
                  onclick={(e) => { e.stopPropagation(); handleDelete(); }}
                  title="Delete node"
                >✕</button>
              {/if}
            </div>
            <div class="f6 fw5 ink-100 truncate">{node.label}</div>
          </div>
        {/each}
      </div>

      <!-- Draggable palette -->
      <div class="absolute top-3 left-3 flex flex-column gap1 bg-white br2 shadow-2 pa2 z-10 ba b--paper-30">
        {#each nodePalette as item}
          <div
            role="button"
            tabindex="0"
            draggable="true"
            ondragstart={() => onPaletteDragStart(item.kind)}
            onclick={() => handleAddNode(item.kind)}
            onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleAddNode(item.kind) } }}
            class="pa2 br1 bg-transparent f7 flex items-center gap2 select-none hover-bg-paper-20 transition-all"
            class:cursor-grab={dragKind !== item.kind}
            class:bg-blue-10={dragKind === item.kind}
            title="Drag {item.label} onto the canvas, or click to add"
          >
            <span class="f5 fw6 ink-50">{item.icon}</span>
            <span class="ink-80">{item.label}</span>
          </div>
        {/each}
      </div>

      <!-- Drop preview ghost -->
      {#if dropPreview}
        <div
          class="absolute br2 ba b--blue-60 bg-blue-10 o-40 pointer-events-none z-20"
          style="left:{dropPreview.x}px;top:{dropPreview.y}px;width:180px;height:60px;"
        ></div>
      {/if}

      <!-- Canvas controls: connect, auto-layout, zoom -->
      <div class="absolute bottom-3 right-3 flex flex-column gap1 z-10">
        <button class="canvas-btn" class:active={connectMode} onclick={toggleConnectMode} aria-label="Connect nodes" title="Connect: click a parent, then a child">⟶</button>
        <button class="canvas-btn" onclick={runAutoLayout} aria-label="Auto layout" title="Auto-layout">⬡</button>
        <button class="canvas-btn" onclick={() => camera.zoom(0.2)} aria-label="Zoom in">+</button>
        <button class="canvas-btn" onclick={() => camera.zoom(-0.2)} aria-label="Zoom out">−</button>
        <button class="canvas-btn" onclick={() => camera.reset()} aria-label="Reset view">⟲</button>
      </div>

      <!-- Connect-mode hint -->
      {#if connectMode}
        <div class="absolute top-2 left-1/2 -translate-x-1/2 pa2 br999 bg-blue-10 blue-60 f7 fw5 pointer-events-none">
          {#if connectFrom}
            Click a child node to attach
          {:else}
            Click a parent node
          {/if}
        </div>
      {/if}

      <!-- Empty hint -->
      {#if $document.root.t === 'NScreen' && $document.root.kids.length === 0}
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-5">
          <div class="bg-white br2 pa4 shadow-2 tc ba b--paper-30">
            <p class="f5 ink-60 mb2">Empty canvas</p>
            <p class="f7 ink-40">Drag a brick here, click the palette, or Alt+drag to pan.</p>
          </div>
        </div>
      {/if}
    </div>

  {:else if mode === 'svelte'}
    <div class="pa3 l:pa4 flex-1 overflow-auto">
      <div class="mw8 center">
        <div class="flex items-center justify-between mb2 pa2 bg-ink-100 br2 br--top">
          <div class="flex items-center gap2">
            <span class="white fw6 f7">Component.svelte (Svelte 5 Runes)</span>
            <span class="bg-green-600 white ph2 pv1 br1 f7 fw6">Zero jQuery • Pure Svelte</span>
          </div>
          <button class="bg-blue-60 white ph3 py1 br1 bn f7 pointer hover-bg-blue-70 transition-all" onclick={() => copyText(svelteCode)}>
            {copied ? 'Copied ✓' : 'Copy Svelte'}
          </button>
        </div>
        <pre class="bg-ink-100 white pa3 br2 br--bottom f7 mono overflow-auto mt0" style="max-height:65vh">{svelteCode}</pre>
      </div>
    </div>

  {:else if mode === 'html'}
    <div class="pa3 l:pa4 flex-1 overflow-auto">
      <div class="mw8 center">
        <div class="flex items-center justify-between mb2 pa2 bg-ink-100 br2 br--top">
          <div class="flex items-center gap2">
            <span class="white fw6 f7">Standalone index.html + CSS</span>
            <span class="bg-blue-60 white ph2 pv1 br1 f7 fw6">0 Dependencies • Instant Load</span>
          </div>
          <button class="bg-blue-60 white ph3 py1 br1 bn f7 pointer hover-bg-blue-70 transition-all" onclick={() => copyText(htmlResult.full)}>
            {copied ? 'Copied ✓' : 'Copy HTML'}
          </button>
        </div>
        <pre class="bg-ink-100 white pa3 br2 br--bottom f7 mono overflow-auto mt0" style="max-height:65vh">{htmlResult.full}</pre>
      </div>
    </div>

  {:else if mode === 'ir'}
    <div class="pa3 l:pa4 flex-1 overflow-auto">
      <div class="mw8 center">
        <div class="flex items-center justify-between mb2 pa2 bg-ink-100 br2 br--top">
          <div class="flex items-center gap2">
            <span class="white fw6 f7">Immutable IR Ledger (JSON AST)</span>
            <span class="bg-purple-60 white ph2 pv1 br1 f7 fw6">Deterministic CRDT Base</span>
          </div>
          <button class="bg-blue-60 white ph3 py1 br1 bn f7 pointer hover-bg-blue-70 transition-all" onclick={() => copyText(irJson)}>
            {copied ? 'Copied ✓' : 'Copy IR'}
          </button>
        </div>
        <pre class="bg-ink-100 white pa3 br2 br--bottom f7 mono overflow-auto mt0" style="max-height:65vh">{irJson}</pre>
      </div>
    </div>
  {/if}
</div>

<style>
  .graph-node {
    background: #fff;
    border: 2px solid #E0E0E0;
    border-left: 4px solid var(--kind-color, #8C8C8C);
    border-radius: 6px;
    padding: 8px;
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
  .graph-node.connect-source {
    border-color: #14AE5C;
    box-shadow: 0 0 0 3px rgba(20, 174, 92, 0.18);
  }
  .edge-path {
    stroke: #CFCFCF;
    stroke-width: 2;
    fill: none;
  }
  .edge-path.selected {
    stroke: #0D82F5;
    stroke-width: 3;
  }
  .edge-hit {
    stroke: transparent;
    stroke-width: 14;
    fill: none;
    pointer-events: stroke;
    cursor: pointer;
  }
  .canvas-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #575757;
    background: #fff;
    border: 1px solid #CFCFCF;
    border-radius: 6px;
    font-size: 14px;
    cursor: pointer;
  }
  .canvas-btn:hover {
    background: #F5F5F5;
  }
  .canvas-btn.active {
    background: #EDF5FF;
    color: #0D82F5;
    border-color: #0D82F5;
  }
</style>
