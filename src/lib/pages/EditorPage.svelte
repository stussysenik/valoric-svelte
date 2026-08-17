<script lang="ts">
  import Toolbar from '$components/Toolbar.svelte'
  import Canvas from '$components/Canvas.svelte'
  import PropertyPanel from '$components/PropertyPanel.svelte'
  import PromptPanel from '$components/PromptPanel.svelte'
  import ThreeViewport from '$components/ThreeViewport.svelte'
  import BlenderPanel from '$components/BlenderPanel.svelte'
  import NodeGraphCanvas from '$components/NodeGraphCanvas.svelte'
  import { selection } from '$stores/selection.js'
  import { history, dispatch } from '$stores/history.js'
  import { is3d, viewMode } from '$stores/mode.js'
  import { nodeGraph, type GraphNodeKind } from '$stores/nodes.js'
  import { document } from '$stores/document.js'
  import { clear } from '$stores/history.js'
  import { graphToIr } from '$core/graph-to-ir.js'
  import { irToGraph } from '$core/ir-to-graph.js'
  import { exportHtml, exportDocument } from '$core/io.js'
  import type { ActionData, App } from '$core/ir.js'

  function handleAction(action: unknown, _nodeId: string) {
    const a = action as ActionData
    if (a.t === 'AIncr') {
      const current = $history.cells[a.cell]
      if (current?.t === 'VInt') {
        dispatch('pointer', { action: a, cell: a.cell, from: current.i, to: current.i + 1 })
      }
    } else if (a.t === 'ASet') {
      dispatch('pointer', { action: a, cell: a.cell, to: a.to })
    } else if (a.t === 'AToggle') {
      const current = $history.cells[a.path.root]
      if (current?.t === 'VBool') {
        dispatch('pointer', { action: a, cell: a.path.root, to: { t: 'VBool', b: !current.b } })
      }
    } else if (a.t === 'AAppend') {
      const list = $history.cells[a.list]
      if (list?.t === 'VList') {
        const newItem = { t: 'VRec' as const, fields: { text: { t: 'VStr' as const, s: 'New item' }, done: { t: 'VBool' as const, b: false } } }
        dispatch('pointer', { action: a, cell: a.list, to: { t: 'VList', of: list.of, items: [...list.items, newItem] } })
      }
    }
  }

  function addNode(kind: GraphNodeKind) {
    const x = 100 + Math.random() * 200
    const y = 100 + Math.random() * 200
    nodeGraph.addNode(kind, x, y)
  }

  function generateFromGraph() {
    const ir = graphToIr($nodeGraph)
    if (ir) {
      document.set(ir)
      clear()
      viewMode.set('visual')
    }
  }

  function editInGraph() {
    const ir = document.get() as App
    if (ir && ir.root) {
      const graph = irToGraph(ir)
      // Update the node graph store by dispatching actions
      nodeGraph.reset()
      for (const node of Object.values(graph.nodes)) {
        nodeGraph.addNode(node.kind, node.x, node.y, node.label)
      }
      // Create edges (need to map old IDs to new IDs)
      const oldToNew: Record<string, string> = {}
      const oldNodes = Object.keys(graph.nodes)
      const newNodes = Object.keys($nodeGraph.nodes)
      oldNodes.forEach((oldId, i) => {
        if (newNodes[i]) oldToNew[oldId] = newNodes[i]
      })
      for (const edge of Object.values(graph.edges)) {
        const from = oldToNew[edge.from]
        const to = oldToNew[edge.to]
        if (from && to) nodeGraph.addEdge(from, to)
      }
      viewMode.set('graph')
    }
  }

  const nodeKinds: { kind: GraphNodeKind; label: string; icon: string }[] = [
    { kind: 'screen', label: 'Screen', icon: '◻' },
    { kind: 'stack', label: 'Stack', icon: '▤' },
    { kind: 'text', label: 'Text', icon: 'T' },
    { kind: 'button', label: 'Button', icon: '▣' },
    { kind: 'input', label: 'Input', icon: '▭' },
    { kind: 'grid', label: 'Grid', icon: '⊞' },
    { kind: 'image', label: 'Image', icon: '🖼' },
  ]
</script>

<div class="editor-layout">
  <PromptPanel />
  <Toolbar />
  <div class="editor-main">
    {#if $is3d}
      <ThreeViewport />
    {:else if $viewMode === 'graph'}
      <div class="graph-editor">
        <aside class="node-palette">
          <div class="palette-header">Nodes</div>
          <div class="palette-grid">
            {#each nodeKinds as n}
              <button class="palette-item" onclick={() => addNode(n.kind)}>
                <span class="palette-icon">{n.icon}</span>
                <span class="palette-label">{n.label}</span>
              </button>
            {/each}
          </div>
          <div class="palette-generate">
            <button class="btn-generate" onclick={generateFromGraph}>
              → Generate page
            </button>
          </div>
        </aside>
        <NodeGraphCanvas />
      </div>
    {:else if $viewMode === 'code'}
      <Canvas onAction={handleAction} />
    {:else}
      <div class="visual-pane">
        <Canvas onAction={handleAction} />
        <div class="visual-actions">
          <button class="btn-edit-graph" onclick={editInGraph} title="Visualize this IR in the graph editor">
            ⬡ Edit in graph
          </button>
          <button class="btn-export-html" onclick={() => exportHtml($document.root, $history)} title="Export as HTML">
            ⬇ HTML
          </button>
        </div>
      </div>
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

  .graph-editor {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  .node-palette {
    width: 180px;
    background: #FFFFFF;
    border-right: 1px solid #E0E0E0;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .palette-header {
    padding: 0.75rem 1rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #575757;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #E0E0E0;
  }

  .palette-grid {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    padding: 0.5rem;
  }

  .palette-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 0.75rem;
    background: transparent;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: all 150ms ease;
    text-align: left;
  }

  .palette-item:hover {
    background: #F5F5F5;
  }

  .palette-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    font-size: 0.875rem;
    color: #5C7CFF;
    background: #EDF5FF;
    border-radius: 4px;
  }

  .palette-label {
    font-size: 0.8125rem;
    color: #141414;
    font-weight: 500;
  }

  .palette-generate {
    padding: 0.75rem;
    border-top: 1px solid #E0E0E0;
    margin-top: auto;
  }

  .btn-generate {
    width: 100%;
    padding: 0.5rem;
    font-size: 0.8125rem;
    font-weight: 600;
    color: #FFFFFF;
    background: #5C7CFF;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: background 150ms ease;
  }

  .btn-generate:hover {
    background: #4A6AE8;
  }

  .visual-pane {
    position: relative;
    flex: 1;
    overflow: hidden;
  }

  .btn-edit-graph {
    position: absolute;
    bottom: 1rem;
    left: 50%;
    transform: translateX(-50%);
    padding: 0.5rem 1rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #5C7CFF;
    background: #FFFFFF;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    cursor: pointer;
    transition: all 150ms ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .btn-edit-graph:hover {
    background: #EDF5FF;
    border-color: #5C7CFF;
  }

  .visual-actions {
    position: absolute;
    bottom: 1rem;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 0.5rem;
  }

  .btn-export-html {
    padding: 0.5rem 1rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #575757;
    background: #FFFFFF;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    cursor: pointer;
    transition: all 150ms ease;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .btn-export-html:hover {
    background: #F5F5F5;
    border-color: #CFCFCF;
  }
</style>
