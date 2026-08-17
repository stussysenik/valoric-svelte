<script lang="ts">
  import { selection } from '$stores/selection.js'
  import { document } from '$stores/document.js'
  import { history, dispatch } from '$stores/history.js'
  import { status, STATUS_FLOW, canAdvance, canGoBack, nextActionLabel } from '$stores/status.js'
  import type { Val, Ty } from '$core/ir.js'

  let { selectedId } = $props<{
    selectedId: string | null
  }>()

  // Combine document cell definitions with folded state values.
  const cells = $derived($document.cells.map((cell) => ({
    ...cell,
    value: $history.cells[cell.id],
  })))

  const selectedCell = $derived(
    selectedId ? $document.cells.find((c) => c.id === selectedId) : null,
  )

  function updateCell(cellId: string, ty: Ty, rawValue: string) {
    const val = parseValue(ty, rawValue)
    if (val) {
      dispatch('key', { cell: cellId, val: val })
    }
  }

  function toggleCell(cellId: string) {
    const current = $history.cells[cellId]
    if (current?.t === 'VBool') {
      dispatch('key', { cell: cellId, val: { t: 'VBool', b: !current.b } })
    }
  }

  function parseValue(ty: Ty, raw: string): Val | null {
    switch (ty.t) {
      case 'TInt': {
        const n = parseInt(raw, 10)
        return isNaN(n) ? null : { t: 'VInt', i: n }
      }
      case 'TFloat': {
        const n = parseFloat(raw)
        return isNaN(n) ? null : { t: 'VFloat', f: n }
      }
      case 'TStr':
        return { t: 'VStr', s: raw }
      case 'TBool':
        return { t: 'VBool', b: raw === 'true' }
      default:
        return null // TList, TRec — not editable in panel yet
    }
  }

  function formatValue(val: Val | undefined): string {
    if (!val) return '—'
    switch (val.t) {
      case 'VInt': return String(val.i)
      case 'VFloat': return String(val.f)
      case 'VStr': return val.s
      case 'VBool': return val.b ? 'true' : 'false'
      case 'VList': return `[${val.items.length}]`
      case 'VRec': return `{${Object.keys(val.fields).length}}`
    }
  }

  function tyLabel(ty: Ty): string {
    switch (ty.t) {
      case 'TInt': return 'int'
      case 'TFloat': return 'float'
      case 'TStr': return 'str'
      case 'TBool': return 'bool'
      case 'TList': return 'list'
      case 'TRec': return 'rec'
    }
  }

  function isEditable(ty: Ty): boolean {
    return ty.t === 'TInt' || ty.t === 'TFloat' || ty.t === 'TStr' || ty.t === 'TBool'
  }
</script>

<div class="property-panel">
  <div class="panel-header">Properties</div>
  <div class="panel-content">
    <!-- Status workflow -->
    <div class="section-title">Status</div>
    <div class="status-row">
      <span class="status-badge" style:color={STATUS_FLOW[$status].color}>
        {STATUS_FLOW[$status].label}
      </span>
      <div class="status-actions">
        {#if $canGoBack}
          <button class="status-btn" onclick={() => status.reject()}>↩</button>
        {/if}
        {#if $canAdvance && $nextActionLabel}
          <button class="status-btn primary" onclick={() => {
            if ($status === 'draft') status.submit()
            else if ($status === 'review') status.approve()
            else if ($status === 'approved') status.ship()
          }}>
            {$nextActionLabel}
          </button>
        {/if}
      </div>
    </div>
    <div class="divider"></div>

    {#if selectedCell}
      <div class="section-title">Selected Node</div>
      <div class="property-row">
        <span class="property-label">ID</span>
        <span class="property-value">{selectedCell.id}</span>
      </div>
      <div class="property-row">
        <span class="property-label">Type</span>
        <span class="property-value">{tyLabel(selectedCell.ty)}</span>
      </div>
      <div class="property-row">
        <span class="property-label">Value</span>
        <span class="property-value">{formatValue($history.cells[selectedCell.id])}</span>
      </div>
      <div class="divider"></div>
    {/if}

    <div class="section-title">Cells</div>
    {#if cells.length === 0}
      <div class="property-hint">No cells defined.</div>
    {:else}
      {#each cells as cell}
        <div class="cell-row">
          <div class="cell-header">
            <span class="cell-id">{cell.id}</span>
            <span class="cell-type">{tyLabel(cell.ty)}</span>
          </div>
          {#if cell.ty.t === 'TBool'}
            <button
              class="cell-bool"
              class:active={cell.value?.t === 'VBool' && cell.value.b}
              onclick={() => toggleCell(cell.id)}
            >
              {cell.value?.t === 'VBool' && cell.value.b ? 'true' : 'false'}
            </button>
          {:else if isEditable(cell.ty)}
            <input
              type="text"
              value={formatValue(cell.value)}
              onchange={(e) => updateCell(cell.id, cell.ty, (e.target as HTMLInputElement).value)}
            />
          {:else}
            <span class="cell-readonly">{formatValue(cell.value)}</span>
          {/if}
        </div>
      {/each}
    {/if}

    {#if selectedId && !selectedCell}
      <div class="property-hint">
        Selected: <code>{selectedId}</code> (not a cell)
      </div>
    {/if}
  </div>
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

  .section-title {
    font-size: 0.7rem;
    font-weight: 600;
    color: #8C8C8C;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin: 0.5rem 0 0.25rem;
  }

  .property-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
  }

  .property-label {
    font-size: 0.75rem;
    color: #575757;
    min-width: 60px;
  }

  .property-value {
    font-size: 0.75rem;
    color: #141414;
    font-family: 'SF Mono', ui-monospace, monospace;
  }

  .divider {
    height: 1px;
    background: #E0E0E0;
    margin: 0.75rem 0;
  }

  .cell-row {
    margin-bottom: 0.5rem;
    padding: 0.375rem;
    background: #FCFCFC;
    border: 1px solid #EBEBEB;
    border-radius: 4px;
  }

  .cell-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.25rem;
  }

  .cell-id {
    font-size: 0.7rem;
    font-weight: 600;
    color: #141414;
    font-family: 'SF Mono', ui-monospace, monospace;
  }

  .cell-type {
    font-size: 0.65rem;
    color: #8C8C8C;
    text-transform: uppercase;
  }

  .cell-row input {
    width: 100%;
    padding: 0.25rem 0.375rem;
    font-size: 0.75rem;
    color: #141414;
    background: #FFFFFF;
    border: 1px solid #E0E0E0;
    border-radius: 3px;
    outline: none;
    font-family: 'SF Mono', ui-monospace, monospace;
  }

  .cell-row input:focus {
    border-color: #5C7CFF;
    box-shadow: 0 0 0 2px rgba(92, 124, 255, 0.1);
  }

  .cell-bool {
    width: 100%;
    padding: 0.25rem;
    font-size: 0.75rem;
    color: #575757;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 3px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .cell-bool:hover {
    background: #EBEBEB;
  }

  .cell-bool.active {
    color: #FFFFFF;
    background: #0D82F5;
    border-color: #0D82F5;
  }

  .cell-readonly {
    font-size: 0.7rem;
    color: #8C8C8C;
    font-family: 'SF Mono', ui-monospace, monospace;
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

  .status-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.5rem;
  }

  .status-badge {
    font-size: 0.75rem;
    font-weight: 600;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    background: #F5F5F5;
  }

  .status-actions {
    display: flex;
    gap: 0.375rem;
    align-items: center;
  }

  .status-btn {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    color: #575757;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 4px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .status-btn:hover {
    background: #EBEBEB;
  }

  .status-btn.primary {
    color: #FFFFFF;
    background: #5C7CFF;
    border-color: #5C7CFF;
    font-weight: 500;
  }

  .status-btn.primary:hover {
    background: #4A6AE8;
  }
</style>
