<script lang="ts">
  import { document } from '$lib/stores/document.js'
  import { selection } from '$lib/stores/selection.js'
  import { theme } from '$lib/stores/theme.js'
  import { serializeApp } from '$core/serialize.js'
  import { emitHtml } from '$core/emit-html.js'
  import { emitSvelteSource } from '$core/emit-svelte.js'
  import type { NodeKind } from '$core/ir.js'
  import NodeGraphCanvas from './NodeGraphCanvas.svelte'
  import type { EditorViewMode } from '$stores/view-system.js'

  let { mode = 'visual' } = $props<{ mode: EditorViewMode }>()

  let copied = $state(false)
  let activeTab = $state<'visual' | 'graph' | 'svelte' | 'html' | 'ir'>('visual')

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
</script>

<div class="flex-1 bg-paper-10 overflow-auto flex flex-column h-100 relative">
  {#if mode === 'visual'}
    <div class="pa3 pa4-l flex-1 overflow-auto">
      <div class="mw8 center">
        <!-- Kernel HUD info -->
        <div class="flex items-center justify-between mb3 pa2 bg-white br2 ba b--paper-30 f7 flex-wrap gap2">
          <div class="flex items-center gap2">
            <span class="br-100 bg-green-600 inline-block" style="width:8px;height:8px"></span>
            <span class="fw6 ink-80">Free Reactive Microkernel Active</span>
            <span class="ink-50 dn di-m">| 0ms round-trip • Local-First memory fold</span>
          </div>
          <span class="ink-60 mono f7">Nodes: {$document.root.t === 'NScreen' ? $document.root.kids.length : 1}</span>
        </div>

        <!-- Rendered surface -->
        <div class="br3 shadow-2 overflow-hidden" style="background: {$theme.colors.paper};">
          {#each [{ node: $document.root, id: 'root' }] as { node, id }}
            {@render renderNode(node, id)}
          {/each}
        </div>
      </div>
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

{#snippet renderNode(node: NodeKind, id: string)}
  {#if node.t === 'NScreen'}
    <div style="display:flex;flex-direction:column;width:100%;">
      {#each node.kids as kid (kid.id)}
        {@render renderNode(kid.k, kid.id)}
      {/each}
    </div>
  {:else if node.t === 'NStack'}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      onclick={() => select(id)}
      style="display:flex;flex-direction:{node.dir === 'dh' ? 'row' : 'column'};gap:{gapValue(node.gap)};align-items:center;justify-content:center;padding:1.5rem;width:100%;box-sizing:border-box;border:{$selection === id ? '2px solid ' + $theme.colors.accent : '2px solid transparent'};border-radius:8px;cursor:pointer;transition:border-color 150ms ease;"
    >
      {#each node.kids as kid (kid.id)}
        {@render renderNode(kid.k, kid.id)}
      {/each}
    </div>
  {:else if node.t === 'NGrid'}
    {@const cols = node.cols === 'c2' ? 2 : node.cols === 'c3' ? 3 : node.cols === 'c4' ? 4 : 6}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      onclick={() => select(id)}
      style="display:grid;grid-template-columns:repeat({cols},1fr);gap:{gapValue(node.gap)};width:100%;padding:1.5rem;box-sizing:border-box;border:{$selection === id ? '2px solid ' + $theme.colors.accent : '2px solid transparent'};border-radius:8px;cursor:pointer;transition:border-color 150ms ease;"
    >
      {#each node.kids as kid (kid.id)}
        {@render renderNode(kid.k, kid.id)}
      {/each}
    </div>
  {:else if node.t === 'NText'}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <p onclick={() => select(id)} style="font-size:1rem;color:{$theme.colors.ink};margin:0;line-height:1.6;cursor:pointer;padding:0.25rem;border-radius:4px;{$selection === id ? 'outline:2px solid ' + $theme.colors.accent : ''}transition:outline 150ms ease;">{node.content}</p>
  {:else if node.t === 'NButton'}
    <button onclick={() => select(id)} style="padding:0.75rem 1.5rem;font-size:1rem;font-weight:600;color:#FFFFFF;background:{$theme.colors.accent};border:none;border-radius:{$theme.radius};cursor:pointer;">{node.label}</button>
  {:else if node.t === 'NInput'}
    <input onclick={() => select(id)} placeholder={node.placeholder} style="padding:0.5rem 0.75rem;font-size:1rem;color:{$theme.colors.ink};background:{$theme.colors.paper};border:1px solid {$theme.colors.muted};border-radius:{$theme.radius};width:100%;box-sizing:border-box;" />
  {:else if node.t === 'NImg'}
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <img onclick={() => select(id)} src={node.src} alt={node.alt} style="max-width:100%;height:auto;border-radius:{$theme.radius};cursor:pointer;" />
  {:else if node.t === 'NCheckout'}
    <button onclick={() => select(id)} style="padding:0.75rem 2rem;font-size:1.125rem;font-weight:600;color:#FFFFFF;background:#14AE5C;border:none;border-radius:{$theme.radius};cursor:pointer;">Checkout</button>
  {/if}
{/snippet}
