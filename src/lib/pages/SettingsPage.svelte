<script lang="ts">
  import { org } from '$lib/org.js'

  let orgName = $state('Acme Corp')
  let orgSlug = $state('acme')
  let notifications = $state(true)
  let darkMode = $state(false)

  function saveSettings() {
    // In production: dispatch to store
  }
</script>

<div class="pa4 pa5-l mw8 center">
  <h1 class="f2 fw7 mb1">Settings</h1>
  <p class="ink-70 f5 mb4">Configure your workspace.</p>

  <!-- Organization -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4">
    <h2 class="f5 fw6 mb3">Organization</h2>
    <div class="flex flex-wrap">
      <div class="w-100 w-50-l pa2">
        <label for="org-name" class="f6 ink-70 db mb1">Name</label>
        <input
          id="org-name"
          bind:value={orgName}
          class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 outline-0"
        />
      </div>
      <div class="w-100 w-50-l pa2">
        <label for="org-slug" class="f6 ink-70 db mb1">Slug</label>
        <input
          id="org-slug"
          bind:value={orgSlug}
          class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 outline-0"
        />
      </div>
    </div>
  </div>

  <!-- Preferences -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4">
    <h2 class="f5 fw6 mb3">Preferences</h2>
    <div class="flex items-center justify-between mb2">
      <div>
        <p class="f6 fw6 mb0">Email notifications</p>
        <p class="ink-50 f7">Get notified when projects change</p>
      </div>
      <button
        class="pa2 br2 bn f6 pointer"
        class:bg-blue-60={notifications}
        class:white={notifications}
        class:bg-paper-30={!notifications}
        onclick={() => notifications = !notifications}
      >
        {notifications ? 'On' : 'Off'}
      </button>
    </div>
    <div class="flex items-center justify-between">
      <div>
        <p class="f6 fw6 mb0">Dark mode</p>
        <p class="ink-50 f7">Use dark theme (coming soon)</p>
      </div>
      <button
        class="pa2 br2 bn f6 pointer"
        class:bg-blue-60={darkMode}
        class:white={darkMode}
        class:bg-paper-30={!darkMode}
        onclick={() => darkMode = !darkMode}
      >
        {darkMode ? 'On' : 'Off'}
      </button>
    </div>
  </div>

  <!-- Team -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4">
    <h2 class="f5 fw6 mb3">Team members</h2>
    <p class="ink-50 f6">Team management coming in Business tier.</p>
  </div>

  <!-- Save -->
  <button
    class="bg-blue-60 white pa2 br2 bn f6 pointer hover-bg-blue-70"
    onclick={saveSettings}
  >
    Save changes
  </button>
</div>
