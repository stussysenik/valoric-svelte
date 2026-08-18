<script lang="ts">
  import { document } from '$lib/stores/document.js'
  import { selection } from '$lib/stores/selection.js'
  import { theme } from '$lib/stores/theme.js'
  import { camera, cameraTransform, screenToCanvas, MIN_ZOOM, MAX_ZOOM } from '$stores/camera.js'
  import { serializeApp } from '$core/serialize.js'
  import { emitHtml } from '$core/emit-html.js'
  import { emitSvelteSource } from '$core/emit-svelte.js'
  import { addNode, removeNode } from '$core/edit.js'
  import type { NodeKind, ChildEntry } from '$core/ir.js'
  import NodeGraphCanvas from './NodeGraphCanvas.svelte'
  import type { EditorViewMode } from '$stores/view-system.js'

  let { mode = 'visual' } = $props<{ mode: EditorViewMode }>()

  let copied = $state(false)
  let activeTab = $state<'visual' | 'graph' | 'svelte' | 'html' | 'ir'>('visual')

  // --- Drag state ---
  let dragging = $state(false)
  let dragId = $state<string | null>(null)
  let dragStartX = $state(0)
  let dragStartY = $state(0)
  let nodeStartX = $state(0)
  let nodeStartY = $state(0)

  // --- Node positions (local overlay for absolute positioning) ---
  // We store x/y per node id so we can freely position on the infinite canvas.
  let positions = $state<Record<string, { x: number; y: number }>>({})

  function gapValue(gap: string): string {
    const map: Record<string, string> = {
      micro: '0.125rem', inline: '0.25rem', within: '0.5rem',
      groupPad: '0.75rem', between: '1rem', sections: '2rem', page: '4rem',
    }
    return map[gap] ?? '1rem'
  }

  function select(id: string) {
    selection.set(id)
  }

  function deselect() {
    selection.set(null)
  }

  // --- Add node ---
  function handleAddNode(kind: string) {
    document.update((app) => {
      const updated = addNode(app, kind, 200, 200)
      return updated
    })
    // Auto-select the last added node
    const kids = $document.root.t === 'NScreen' ? $document.root.kids : []
    if (kids.length > 0) {
      const last = kids[kids.length - 1]
      if (last) selection.set(last.id)
    }
  }

  // --- Delete selected ---
  function handleDelete() {
    if ($selection) {
      document.update((app) => removeNode(app, $selection!))
      selection.set(null)
    }
  }

  // --- Keyboard: delete selected node ---
  function handleKeyDown(e: KeyboardEvent) {
    if ((e.key === 'Delete' || e.key === 'Backspace') && $selection) {
      // Don't delete if user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      e.preventDefault()
      handleDelete()
    }
  }

  // --- Drag handlers ---
  function startDrag(e: MouseEvent, id: string) {
    e.stopPropagation()
    e.preventDefault()
    dragging = true
    dragId = id
    dragStartX = e.clientX
    dragStartY = e.clientY
    const pos = positions[id] ?? { x: 0, y: 0 }
    nodeStartX = pos.x
    nodeStartY = pos.y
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

  // --- Wheel zoom ---
  function handleWheel(e: WheelEvent) {
    e.preventDefault()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const dz = -e.deltaY * 0.001
    camera.zoom(dz, sx, sy)
  }

  // --- Pan (drag empty space) ---
  let panning = $state(false)
  let panStartX = $state(0)
  let panStartY = $state(0)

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

  // --- Click empty canvas to deselect ---
  function handleCanvasClick(e: MouseEvent) {
    if (e.target === e.currentTarget || (e.target as HTMLElement).classList.contains('canvas-bg')) {
      deselect()
    }
  }

  let irJson = $derived(serializeApp($document))
  let htmlResult = $derived(emitHtml($document.root, null))
  let svelteCode = $derived(emitSvelteSource($document.root, $theme))

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      copied = true
      setTimeout(() => copied = false, 1500)
    } catch {
      // fallback
    }
  }

  // --- Node palette ---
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
    <!-- Interactive editor canvas -->
    <div class="flex-1 relative overflow-hidden select-none on-wheel={handleWheel}"
      onmousedown={(e) => { startPan(e); handleCanvasClick(e); }}
      onmousemove={(e) => { onPanMove(e); }}
      onmouseup={endPan}
      onmouseleave={endPan}
      style="cursor: {dragging ? 'grabbing' : panning ? 'grabbing' : 'grab'}"
    >
      <!-- Camera-transformed layer -->
      <div class="absolute top-0 left-0 w-full h-full" style:transform={$cameraTransform} style="transform-origin: 0 0;">
        <!-- Grid background -->
        <div class="canvas-bg absolute pointer-events-none" style="top:-5000px;left:-5000px;width:10000px;height:10000px;background-image:radial-gradient(circle, #CFCFCF 1px, transparent 1px);background-size:24px 24px;"></div>

        <!-- Render IR nodes as absolutely-positioned draggable elements -->
        {#if $document.root.t === 'NScreen'}
          {#each $document.root.kids as kid (kid.id)}
            {@render renderInteractiveNode(kid, kid.id, 0, 0)}
          {/each}
        {/if}
      </div>

      <!-- Floating toolbar for adding nodes -->
      <div class="absolute top-3 left-1/2 translate-x--50 flex gap1 bg-white br2 shadow-2 pa1 z-10 ba b--paper-30">
        {#each nodePalette as item}
          <button
            class="pa2 br1 bn bg-transparent pointer f7 hover-bg-paper-20 transition-all flex items-center gap1"
            onclick={() => handleAddNode(item.kind)}
            title="Add {item.label}"
          >
            <span class="f6 fw6 ink-50">{item.icon}</span>
            <span class="ink-80">{item.label}</span>
          </button>
        {/each}
      </div>

      <!-- Zoom controls -->
      <div class="absolute bottom-3 right-3 flex flex-column gap1 z-10">
        <button class="zoom-btn br2 bn f6 pointer bg-white ba b--paper-40 hover-bg-paper-20" onclick={() => camera.zoom(0.2)} aria-label="Zoom in">+</button>
        <button class="zoom-btn br2 bn f6 pointer bg-white ba b--paper-40 hover-bg-paper-20" onclick={() => camera.zoom(-0.2)} aria-label="Zoom out">−</button>
        <button class="zoom-btn br2 bn f6 pointer bg-white ba b--paper-40 hover-bg-paper-20" onclick={() => camera.reset()} aria-label="Reset view">⟲</button>
      </div>

      <!-- Hint when empty -->
      {#if $document.root.t === 'NScreen' && $document.root.kids.length === 0}
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-5">
          <div class="bg-white br2 pa4 shadow-2 tc ba b--paper-30">
            <p class="f5 ink-60 mb2">Empty canvas</p>
            <p class="f7 ink-40">Use the toolbar above to add nodes, or Alt+drag to pan.</p>
          </div>
        </div>
      {/if}
    </div>
  {:else if mode === 'graph'}
    <div class="flex-1 h-100 relative">
      <NodeGraphCanvas />
    </div>
  {:else if mode === 'svelte'}
    <div class="pa3 pa4-l flex-1 overflow-auto">
      <div class="mw8 center">
        <div class="flex items-center justify-between mb2 pa2 bg-ink-100 br2 br--top">
          <div class="flex items-center gap2">
            <span class="white fw6 f7">Component.svelte (Svelte 5 Runes)</span>
            <span class="bg-green-600 white ph2 pv1 br1 f7 fw6">Zero jQuery • Pure Svelte</span>
          </div>
          <button
            class="bg-blue-60 white ph3 py1 br1 bn f7 pointer hover-bg-blue-70 transition-all"
            onclick={() => copyText(svelteCode)}
          >
            {copied ? 'Copied ✓' : 'Copy Svelte'}
          </button>
        </div>
        <pre class="bg-ink-100 white pa3 br2 br--bottom f7 mono overflow-auto mt0" style="max-height:65vh">{svelteCode}</pre>
      </div>
    </div>
  {:else if mode === 'html'}
    <div class="pa3 pa4-l flex-1 overflow-auto">
      <div class="mw8 center">
        <div class="flex items-center justify-between mb2 pa2 bg-ink-100 br2 br--top">
          <div class="flex items-center gap2">
            <span class="white fw6 f7">Standalone index.html + CSS</span>
            <span class="bg-blue-60 white ph2 pv1 br1 f7 fw6">0 Dependencies • Instant Load</span>
          </div>
          <button
            class="bg-blue-60 white ph3 py1 br1 bn f7 pointer hover-bg-blue-70 transition-all"
            onclick={() => copyText(htmlResult.full)}
          >
            {copied ? 'Copied ✓' : 'Copy HTML'}
          </button>
        </div>
        <pre class="bg-ink-100 white pa3 br2 br--bottom f7 mono overflow-auto mt0" style="max-height:65vh">{htmlResult.full}</pre>
      </div>
    </div>
  {:else if mode === 'ir'}
    <div class="pa3 pa4-l flex-1 overflow-auto">
      <div class="mw8 center">
        <div class="flex items-center justify-between mb2 pa2 bg-ink-100 br2 br--top">
          <div class="flex items-center gap2">
            <span class="white fw6 f7">Immutable IR Ledger (JSON AST)</span>
            <span class="bg-purple-60 white ph2 pv1 br1 f7 fw6">Deterministic CRDT Base</span>
          </div>
          <button
            class="bg-blue-60 white ph3 py1 br1 bn f7 pointer hover-bg-blue-70 transition-all"
            onclick={() => copyText(irJson)}
          >
            {copied ? 'Copied ✓' : 'Copy IR'}
          </button>
        </div>
        <pre class="bg-ink-100 white pa3 br2 br--bottom f7 mono overflow-auto mt0" style="max-height:65vh">{irJson}</pre>
      </div>
    </div>
  {/if}
</div>

{#snippet renderInteractiveNode(entry: ChildEntry, id: string, depth: number, offsetX: number)}
  {@const pos = positions[id] ?? { x: offsetX + 20, y: 20 + depth * 120 }}
  {@const node = entry.k}
  <div
    class="absolute pointer-events-auto"
    style="left:{pos.x}px;top:{pos.y}px;min-width:180px;"
  >
    <div
      class="bg-white br2 shadow-1 ba pa2"
      class:b--blue-60={$selection === id}
      class:b--paper-30={$selection !== id}
      class:shadow-2={$selection === id}
      style="{$selection === id ? 'box-shadow: 0 0 0 2px rgba(13,130,245,0.2)' : ''}"
      onmousedown={(e) => startDrag(e, id)}
      onclick={(e) => { e.stopPropagation(); select(id); }}
    >
      <!-- Node header (drag handle) -->
      <div class="flex items-center justify-between mb1">
        <span class="f7 fw6 ttc ink-50">{node.t.slice(1)}</span>
        {#if $selection === id}
          <button
            class="br1 bn bg-transparent pointer f7 red-60 hover-bg-red-10 pa1"
            onclick={(e) => { e.stopPropagation(); handleDelete(); }}
            title="Delete node"
          >✕</button>
        {/if}
      </div>
      <!-- Node preview -->
      {@render renderNodePreview(node, id)}
    </div>
    <!-- Render children (for containers) -->
    {#if 'kids' in node && node.kids.length > 0}
      <div class="mt2 ml3">
        {#each node.kids as child (child.id)}
          {@render renderInteractiveNode(child, child.id, depth + 1, pos.x)}
        {/each}
      </div>
    {/if}
  </div>
{/snippet}

{#snippet renderNodePreview(node: NodeKind, id: string)}
  {#if node.t === 'NStack'}
    <div class="flex {node.dir === 'dh' ? 'flex-row' : 'flex-column'}" style="gap:{gapValue(node.gap)};min-height:40px;">
      {#if node.kids.length === 0}
        <span class="f7 ink-30 italic">empty stack</span>
      {:else}
        <span class="f7 ink-50">{node.kids.length} children</span>
      {/if}
    </div>
  {:else if node.t === 'NText'}
    <p class="f6 ink ma0 truncate">{node.content}</p>
  {:else if node.t === 'NButton'}
    <button class="br1 pa1 ph2 f7 fw6 bg-blue-60 white bn">{node.label}</button>
  {:else if node.t === 'NInput'}
    <input placeholder={node.placeholder} class="w-100 pa1 br1 ba b--paper-40 f7 bg-paper-10" />
  {:else if node.t === 'NImg'}
    <img src={node.src} alt={node.alt} class="br1" style="max-width:160px;max-height:80px;object-fit:cover;" />
  {:else if node.t === 'NGrid'}
    <div class="grid" style="grid-template-columns:repeat({node.cols === 'c2' ? 2 : node.cols === 'c3' ? 3 : node.cols === 'c4' ? 4 : 6},1fr);gap:{gapValue(node.gap)};min-height:40px;">
      {#if node.kids.length === 0}
        <span class="f7 ink-30 italic col-span-full">empty grid</span>
      {:else}
        <span class="f7 ink-50 col-span-full">{node.kids.length} children</span>
      {/if}
    </div>
  {:else if node.t === 'NCheckout'}
    <button class="br1 pa1 ph2 f7 fw6 bn" style="background:#14AE5C;color:white;">Checkout</button>
  {:else}
    <span class="f7 ink-50">{node.t}</span>
  {/if}
{/snippet}

<style>
  .zoom-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #575757;
  }
  .zoom-btn:hover {
    background: #F5F5F5;
  }
  .col-span-full {
    grid-column: 1 / -1;
  }
</style>
