<script lang="ts">
  import { document } from '$lib/stores/document.js'
  import { selection } from '$lib/stores/selection.js'
  import { theme } from '$lib/stores/theme.js'
  import { findNode, mapNode, setTextContent, setButtonLabel, setStackDir, setStackGap, flattenNodes } from '$core/edit.js'
  import type { NodeKind, SpaceRank, Dir, Cols } from '$core/ir.js'

  const gaps: SpaceRank[] = ['micro', 'inline', 'within', 'groupPad', 'between', 'sections', 'page']
  const dirs: Dir[] = ['dh', 'dv']
  const colOptions = [2, 3, 4, 6] as const
  function toCols(n: 2 | 3 | 4 | 6): Cols {
    return `c${n}` as Cols
  }

  let selectedNode = $derived($selection ? findNode($document.root, $selection) : null)
  let selectedId = $derived($selection ?? '')
  let tree = $derived(flattenNodes($document.root))

  function edit(fn: (app: typeof $document) => typeof $document) {
    document.update(fn)
  }

  function selectNode(id: string) {
    selection.set(id)
  }
</script>

<div class="flex flex-column h-100">
  <!-- Node tree -->
  <div class="bb b--paper-30 pa2">
    <h4 class="f7 fw6 ink-50 mb2">Document</h4>
    <div class="overflow-auto" style="max-height: 180px">
      {#each tree as node (node.id)}
        <button
          class="db w-100 tl pa1 f7 br1 bn pointer hover-bg-paper-20"
          class:bg-blue-10={node.id === $selection}
          style="padding-left: {node.depth * 12 + 4}px"
          onclick={() => selectNode(node.id)}
        >
          <span class="ink-50 mr1">{node.kind.slice(1)}</span>
          <span class="ink">{node.label}</span>
        </button>
      {/each}
    </div>
  </div>

  <!-- Properties -->
  <div class="flex-1 overflow-auto pa3">
    {#if selectedNode}
      <h4 class="f7 fw6 ink-50 mb3">Properties</h4>

      <!-- Text content -->
      {#if selectedNode.t === 'NText'}
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Content</label>
          <input
            type="text"
            value={selectedNode.content}
            oninput={(e) => edit((app) => setTextContent(app, selectedId, e.currentTarget.value))}
            class="w-100 pa2 br2 ba b--paper-40 bg-paper-10 f6 outline-0"
          />
        </div>
      {/if}

      <!-- Button label -->
      {#if selectedNode.t === 'NButton'}
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Label</label>
          <input
            type="text"
            value={selectedNode.label}
            oninput={(e) => edit((app) => setButtonLabel(app, selectedId, e.currentTarget.value))}
            class="w-100 pa2 br2 ba b--paper-40 bg-paper-10 f6 outline-0"
          />
        </div>
      {/if}

      <!-- Stack direction -->
      {#if selectedNode.t === 'NStack'}
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Direction</label>
          <div class="flex gap2">
            {#each dirs as d}
              <button
                class="pa2 br2 bn f7 pointer flex-1"
                class:bg-blue-60={selectedNode.dir === d}
                class:white={selectedNode.dir === d}
                class:bg-paper-20={selectedNode.dir !== d}
                class:ink-50={selectedNode.dir !== d}
                onclick={() => edit((app) => setStackDir(app, selectedId, d))}
              >
                {d === 'dh' ? 'horizontal' : 'vertical'}
              </button>
            {/each}
          </div>
        </div>
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Gap</label>
          <select
            value={selectedNode.gap}
            onchange={(e) => edit((app) => setStackGap(app, selectedId, e.currentTarget.value as SpaceRank))}
            class="w-100 pa2 br2 ba b--paper-40 bg-paper-10 f6 outline-0"
          >
            {#each gaps as g}
              <option value={g}>{g}</option>
            {/each}
          </select>
        </div>
      {/if}

      <!-- Grid columns -->
      {#if selectedNode.t === 'NGrid'}
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Columns</label>
          <div class="flex gap2">
            {#each colOptions as c}
              <button
                class="pa2 br2 bn f7 pointer flex-1"
                class:bg-blue-60={selectedNode.cols === toCols(c)}
                class:white={selectedNode.cols === toCols(c)}
                class:bg-paper-20={selectedNode.cols !== toCols(c)}
                class:ink-50={selectedNode.cols !== toCols(c)}
                onclick={() => edit((app) => mapNode(app, selectedId, (n) => n.t === 'NGrid' ? { ...n, cols: toCols(c) } : n))}
              >
                {c}
              </button>
            {/each}
          </div>
        </div>
      {/if}

      <!-- Screen title -->
      {#if selectedNode.t === 'NScreen'}
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Title</label>
          <input
            type="text"
            value={selectedNode.title}
            oninput={(e) => edit((app) => mapNode(app, selectedId, (n) => n.t === 'NScreen' ? { ...n, title: e.currentTarget.value } : n))}
            class="w-100 pa2 br2 ba b--paper-40 bg-paper-10 f6 outline-0"
          />
        </div>
      {/if}

      <!-- Input placeholder -->
      {#if selectedNode.t === 'NInput'}
        <div class="mb3">
          <label class="f7 ink-50 db mb1">Placeholder</label>
          <input
            type="text"
            value={selectedNode.placeholder}
            oninput={(e) => edit((app) => mapNode(app, selectedId, (n) => n.t === 'NInput' ? { ...n, placeholder: e.currentTarget.value } : n))}
            class="w-100 pa2 br2 ba b--paper-40 bg-paper-10 f6 outline-0"
          />
        </div>
      {/if}

    {:else}
      <div class="f7 ink-50 tc pa3">Select a node to edit</div>
    {/if}
  </div>

  <!-- Theme -->
  <div class="bt b--paper-30 pa3">
    <h4 class="f7 fw6 ink-50 mb2">Theme</h4>
    <div class="flex gap2 mb2">
      <label class="f7 ink-50 db flex-1">
        Ink
        <input type="color" value={$theme.colors.ink} oninput={(e) => theme.setColor('ink', e.currentTarget.value)} class="w-100 db mt1 br2" />
      </label>
      <label class="f7 ink-50 db flex-1">
        Accent
        <input type="color" value={$theme.colors.accent} oninput={(e) => theme.setColor('accent', e.currentTarget.value)} class="w-100 db mt1 br2" />
      </label>
    </div>
    <div class="flex gap2">
      <label class="f7 ink-50 db flex-1">
        Paper
        <input type="color" value={$theme.colors.paper} oninput={(e) => theme.setColor('paper', e.currentTarget.value)} class="w-100 db mt1 br2" />
      </label>
      <label class="f7 ink-50 db flex-1">
        Muted
        <input type="color" value={$theme.colors.muted} oninput={(e) => theme.setColor('muted', e.currentTarget.value)} class="w-100 db mt1 br2" />
      </label>
    </div>
    <button class="w-100 mt2 pa2 br2 bn f7 pointer bg-paper-20 ink-50 hover-bg-paper-30" onclick={() => theme.reset()}>
      Reset theme
    </button>
  </div>
</div>
