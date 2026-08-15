<script lang="ts">
  import { selection } from '$stores/selection.js'
  import { document } from '$stores/document.js'
  import { history } from '$stores/history.js'

  let { selectedId } = $props<{
    selectedId: string | null
  }>()

  function updateCellValue(cellId: string, value: string) {
    history.dispatch('key', { cell: cellId, val: { t: 'VStr', s: value } })
  }

  function updateCellInt(cellId: string, value: number) {
    history.dispatch('key', { cell: cellId, val: { t: 'VInt', i: value } })
  }
</script>

<div class="property-panel">
  {#if selectedId}
    <div class="panel-header">Properties</div>
    <div class="panel-content">
      <div class="property-row">
        <label>ID</label>
        <input type="text" value={selectedId} disabled />
      </div>
      <div class="property-row">
        <label>Kind</label>
        <span class="property-value">Node</span>
      </div>
      <div class="property-hint">
        Selected node: <code>{selectedId}</code>
      </div>
    </div>
  {:else}
    <div class="panel-empty">
      <p>Select a node to edit its properties</p>
    </div>
  {/if}
</div>

<style>
  .property-panel {
    width: 240px;
    background: #FFFFFF;
    border-left: 1px solid #E0E0E0;
    overflow-y: auto;
    flex-shrink: 0;
  }

  .panel-header {
    padding: 0.75rem 1rem;
    font-size: 0.75rem;
    font-weight: 600;
    color: #575757;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    border-bottom: 1px solid #E0E0E0;
  }

  .panel-content {
    padding: 0.75rem 1rem;
  }

  .property-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .property-row label {
    font-size: 0.75rem;
    color: #575757;
    min-width: 60px;
  }

  .property-row input {
    flex: 1;
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    color: #141414;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 4px;
  }

  .property-value {
    font-size: 0.75rem;
    color: #141414;
  }

  .property-hint {
    font-size: 0.75rem;
    color: #8C8C8C;
    margin-top: 0.5rem;
  }

  .property-hint code {
    padding: 0.125rem 0.25rem;
    background: #F5F5F5;
    border-radius: 3px;
    font-family: 'SF Mono', ui-monospace, monospace;
    font-size: 0.7rem;
  }

  .panel-empty {
    padding: 2rem 1rem;
    text-align: center;
    font-size: 0.75rem;
    color: #8C8C8C;
  }
</style>
