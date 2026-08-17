<script lang="ts">
  import { document } from '$lib/stores/document.js'
  import { selection } from '$lib/stores/selection.js'
  import { theme } from '$lib/stores/theme.js'
  import { serializeApp } from '$core/serialize.js'
  import type { NodeKind } from '$core/ir.js'

  let { mode } = $props<{ mode: 'canvas' | 'code' }>()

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
</script>

<div class="flex-1 bg-paper-10 overflow-auto pa4">
  {#if mode === 'canvas'}
    <div class="mw8 center">
      <div class="br3 shadow-lg overflow-hidden" style="background: {$theme.colors.paper}; min-height: 300px;">
        {#each [{ node: $document.root, id: 'root' }] as { node, id }}
          {@render renderNode(node, id)}
        {/each}
      </div>
    </div>
  {:else}
    <div class="mw8 center">
      <pre class="bg-ink-100 white pa3 br3 f7 mono overflow-auto" style="max-height: 70vh">{irJson}</pre>
    </div>
  {/if}
</div>

{#snippet renderNode(node: NodeKind, id: string)}
  {#if node.t === 'NScreen'}
    <div style="display: flex; flex-direction: column; align-items: center; gap: 2rem; padding: 2rem; min-height: 280px;">
      {#each node.kids as kid (kid.id)}
        {@render renderNode(kid.k, kid.id)}
      {/each}
    </div>
  {:else if node.t === 'NStack'}
    <div
      onclick={() => select(id)}
      style="display: flex; flex-direction: {node.dir === 'dh' ? 'row' : 'column'}; gap: {gapValue(node.gap)}; align-items: center; justify-content: center; padding: 1rem; border: {$selection === id ? '2px solid ' + $theme.colors.accent : '2px solid transparent'}; border-radius: 4px; cursor: pointer;"
    >
      {#each node.kids as kid (kid.id)}
        {@render renderNode(kid.k, kid.id)}
      {/each}
    </div>
  {:else if node.t === 'NGrid'}
    {@const cols = node.cols === 'c2' ? 2 : node.cols === 'c3' ? 3 : node.cols === 'c4' ? 4 : 6}
    <div
      onclick={() => select(id)}
      style="display: grid; grid-template-columns: repeat({cols}, 1fr); gap: {gapValue(node.gap)}; width: 100%; border: {$selection === id ? '2px solid ' + $theme.colors.accent : '2px solid transparent'}; border-radius: 4px; cursor: pointer;"
    >
      {#each node.kids as kid (kid.id)}
        {@render renderNode(kid.k, kid.id)}
      {/each}
    </div>
  {:else if node.t === 'NText'}
    <p onclick={() => select(id)} style="font-size: 1rem; color: {$theme.colors.ink}; margin: 0; line-height: 1.5; cursor: pointer; padding: 0.25rem; border-radius: 4px; {$selection === id ? 'outline: 2px solid ' + $theme.colors.accent : ''}">{node.content}</p>
  {:else if node.t === 'NButton'}
    <button onclick={() => select(id)} style="padding: 0.5rem 1rem; font-size: 1rem; font-weight: 600; color: #FFFFFF; background: {$theme.colors.accent}; border: none; border-radius: {$theme.radius}; cursor: pointer;">{node.label}</button>
  {:else if node.t === 'NInput'}
    <input onclick={() => select(id)} placeholder={node.placeholder} style="padding: 0.5rem 0.75rem; font-size: 1rem; color: {$theme.colors.ink}; background: {$theme.colors.paper}; border: 1px solid {$theme.colors.muted}; border-radius: {$theme.radius};" />
  {:else if node.t === 'NImg'}
    <img onclick={() => select(id)} src={node.src} alt={node.alt} style="max-width: 100%; height: auto; border-radius: {$theme.radius}; cursor: pointer;" />
  {:else if node.t === 'NCheckout'}
    <button onclick={() => select(id)} style="padding: 0.75rem 2rem; font-size: 1.125rem; font-weight: 600; color: #FFFFFF; background: #14AE5C; border: none; border-radius: {$theme.radius}; cursor: pointer;">Checkout</button>
  {/if}
{/snippet}
