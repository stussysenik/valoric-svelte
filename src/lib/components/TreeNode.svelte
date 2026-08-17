<script lang="ts">
  import type { RenderedNode } from '$core/emit.js'
  import TreeNode from './TreeNode.svelte'

  let {
    node,
    onSelect,
    selectedId = null,
    nodeId = '',
  } = $props<{
    node: RenderedNode
    onSelect?: (id: string) => void
    selectedId?: string | null
    nodeId?: string
  }>()

  function handleClick(e: MouseEvent) {
    e.stopPropagation()
    onSelect?.(nodeId)
  }

  function handleButtonClick(e: MouseEvent) {
    e.stopPropagation()
    onSelect?.(nodeId)
    // Button actions are handled by the canvas via event delegation
  }

  function handleInput(e: Event) {
    e.stopPropagation()
    onSelect?.(nodeId)
  }

  const styleStr = $derived(
    Object.entries(node.style)
      .map(([k, v]) => `${kebab(k)}: ${v}`)
      .join('; ')
  )

  function kebab(str: string): string {
    return str.replace(/([A-Z])/g, '-$1').toLowerCase()
  }
</script>

<!-- svelte-ignore a11y-click-events-have-key-events -->
<svelte:element
  this={node.tag}
  class={node.classes.join(' ')}
  style={styleStr}
  {...node.props}
  on:click={node.tag === 'button' ? handleButtonClick : handleClick}
  on:input={node.tag === 'input' ? handleInput : undefined}
>
  {#each node.children as child, i}
    <TreeNode
      node={child}
      {onSelect}
      {selectedId}
      nodeId={child.props.id as string}
    />
  {/each}}
</svelte:element>
