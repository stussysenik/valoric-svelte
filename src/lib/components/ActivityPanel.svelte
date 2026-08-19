<script lang="ts">
  import { log } from '$lib/stores/log.js'
  import type { LogEntry, Op } from '$lib/stores/log.js'

  function actorIcon(a: LogEntry['a']): string {
    return a === 'golem' ? '✦' : a === 'import' ? '⬇' : '👤'
  }

  function actorLabel(a: LogEntry['a']): string {
    return a === 'golem' ? 'AI' : a === 'import' ? 'Import' : 'You'
  }

  function opColor(op: Op): string {
    switch (op) {
      case 'add': return 'green-70'
      case 'remove': return 'red-60'
      case 'edit': return 'blue-60'
      case 'move': return 'ink-50'
      case 'generate': return 'purple-700'
      case 'status': return 'amber-700'
      default: return 'ink-50'
    }
  }

  function timeAgo(t: number): string {
    const s = Math.floor((Date.now() - t) / 1000)
    if (s < 5) return 'just now'
    if (s < 60) return `${s}s ago`
    const m = Math.floor(s / 60)
    if (m < 60) return `${m}m ago`
    return `${Math.floor(m / 60)}h ago`
  }
</script>

<div class="pa3 flex flex-column h-100">
  <div class="flex items-center justify-between mb2">
    <h3 class="f6 fw6">Activity</h3>
    <span class="f7 ink-40">{$log.length}</span>
  </div>

  {#if $log.length === 0}
    <p class="f7 ink-40 italic">No activity yet. Add a node or generate a page.</p>
  {:else}
    <div class="flex-1 overflow-auto">
      {#each [...$log].reverse() as entry (entry.seq)}
        <div class="flex items-start gap2 pb2 mb2 bb b--paper-20">
          <span class="f6 {opColor(entry.op)} mt0" title={actorLabel(entry.a)}>{actorIcon(entry.a)}</span>
          <div class="flex-1 min-w-0">
            <p class="f7 ink-80 lh-copy ma0">{entry.summary}</p>
            <p class="f7 ink-40 mt0">{timeAgo(entry.t)}</p>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>
