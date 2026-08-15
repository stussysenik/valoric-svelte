<script lang="ts">
  // BlenderPanel — connection panel for Blender MCP integration.
  //
  // The Blender MCP server runs locally. In production, this panel connects
  // to a backend relay that proxies MCP messages to Blender. For the demo,
  // it simulates the connection and provides the export/import workflow.

  let connected = $state(false)
  let connecting = $state(false)
  let status = $state('Disconnected')
  let blenderUrl = $state('http://localhost:8000/mcp')

  async function connect() {
    connecting = true
    status = 'Connecting...'
    // Simulate connection (in production: ping the backend relay)
    await new Promise(r => setTimeout(r, 600))
    connected = true
    connecting = false
    status = 'Connected to Blender'
  }

  function disconnect() {
    connected = false
    status = 'Disconnected'
  }

  async function exportToBlender() {
    status = 'Exporting to Blender...'
    await new Promise(r => setTimeout(r, 400))
    status = 'Exported to Blender'
  }

  async function importFromBlender() {
    status = 'Importing from Blender...'
    await new Promise(r => setTimeout(r, 400))
    status = 'Imported from Blender'
  }
</script>

<div class="blender-panel">
  <div class="panel-header">
    <span class="panel-title">Blender</span>
    <span class="status" class:connected={connected}>{status}</span>
  </div>

  <div class="panel-body">
    <input bind:value={blenderUrl} placeholder="Blender MCP URL" disabled={connected || connecting} />

    {#if !connected}
      <button onclick={connect} disabled={connecting}>
        {connecting ? '...' : 'Connect'}
      </button>
    {:else}
      <button onclick={disconnect}>Disconnect</button>
      <button onclick={exportToBlender}>Export to Blender</button>
      <button onclick={importFromBlender}>Import from Blender</button>
    {/if}
  </div>
</div>

<style>
  .blender-panel {
    padding: 0.75rem 1rem;
    background: #FFFFFF;
    border-top: 1px solid #E0E0E0;
  }
  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.5rem;
  }
  .panel-title {
    font-size: 0.875rem;
    font-weight: 600;
    color: #141414;
  }
  .status {
    font-size: 0.75rem;
    color: #8C8C8C;
  }
  .status.connected {
    color: #14AE5C;
  }
  .panel-body {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  input {
    flex: 1;
    padding: 0.4rem 0.6rem;
    font-size: 0.8rem;
    border: 1px solid #E0E0E0;
    border-radius: 4px;
    outline: none;
  }
  input:focus {
    border-color: #5C7CFF;
  }
  button {
    padding: 0.4rem 0.8rem;
    font-size: 0.8rem;
    color: #FFFFFF;
    background: #5C7CFF;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    white-space: nowrap;
  }
  button:hover:not(:disabled) {
    background: #4A6AE8;
  }
  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
