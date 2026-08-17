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

<div class="pa3 bg-white bt b--paper-30">
  <div class="flex items-center justify-between mb2">
    <span class="f6 fw6">Blender</span>
    <span class="f7" class:green-60={connected} class:ink-50={!connected}>{status}</span>
  </div>

  <div class="flex items-center gap2">
    <input bind:value={blenderUrl} placeholder="Blender MCP URL" disabled={connected || connecting} class="flex-1 pa2 f6 ba b--paper-40 br2 bg-paper-20 outline-0" />

    {#if !connected}
      <button onclick={connect} disabled={connecting} class="pa2 br2 bn f6 pointer white bg-blue-60 hover-bg-blue-70">
        {connecting ? '...' : 'Connect'}
      </button>
    {:else}
      <button onclick={disconnect} class="pa2 br2 bn f6 pointer bg-paper-20 hover-bg-paper-30">Disconnect</button>
      <button onclick={exportToBlender} class="pa2 br2 bn f6 pointer bg-paper-20 hover-bg-paper-30">Export</button>
      <button onclick={importFromBlender} class="pa2 br2 bn f6 pointer bg-paper-20 hover-bg-paper-30">Import</button>
    {/if}
  </div>
</div>
