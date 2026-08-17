<script lang="ts">
  import { router } from '$lib/router.js'
  import { org } from '$lib/org.js'

  let newProjectName = $state('')
  let newProjectDesc = $state('')

  function createProject() {
    if (!newProjectName.trim()) return
    // In production: dispatch to store
    newProjectName = ''
    newProjectDesc = ''
  }
</script>

<div class="pa4 pa5-l mw8 center">
  <h1 class="f2 fw7 mb1">Dashboard</h1>
  <p class="ink-70 f5 mb4">Welcome to {$org.name}'s workspace.</p>

  <!-- Quick actions -->
  <div class="flex flex-wrap mb5">
    <div class="w-100 w-50-m w-25-l pa2">
      <button
        class="w-100 bg-white br2 pa3 ba b--paper-30 tl pointer hover-bg-paper-20"
        onclick={() => router.navigate('editor')}
      >
        <span class="f4 db mb1">＋</span>
        <span class="f6 fw6 db">New project</span>
        <span class="f7 ink-50 db">Open the node graph editor</span>
      </button>
    </div>
    <div class="w-100 w-50-m w-25-l pa2">
      <button
        class="w-100 bg-white br2 pa3 ba b--paper-30 tl pointer hover-bg-paper-20"
        onclick={() => router.navigate('pricing')}
      >
        <span class="f4 db mb1">◈</span>
        <span class="f6 fw6 db">Invite team</span>
        <span class="f7 ink-50 db">Add seats to your workspace</span>
      </button>
    </div>
    <div class="w-100 w-50-m w-25-l pa2">
      <button
        class="w-100 bg-white br2 pa3 ba b--paper-30 tl pointer hover-bg-paper-20"
        onclick={() => router.navigate('billing')}
      >
        <span class="f4 db mb1">◫</span>
        <span class="f6 fw6 db">Billing</span>
        <span class="f7 ink-50 db">Manage your subscription</span>
      </button>
    </div>
    <div class="w-100 w-50-m w-25-l pa2">
      <button
        class="w-100 bg-white br2 pa3 ba b--paper-30 tl pointer hover-bg-paper-20"
        onclick={() => router.navigate('settings')}
      >
        <span class="f4 db mb1">⚙</span>
        <span class="f6 fw6 db">Settings</span>
        <span class="f7 ink-50 db">Configure your workspace</span>
      </button>
    </div>
  </div>

  <!-- Create project form -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb5">
    <h2 class="f5 fw6 mb3">Create a project</h2>
    <div class="flex flex-wrap">
      <div class="w-100 w-50-l pa2">
        <input
          bind:value={newProjectName}
          placeholder="Project name"
          class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 outline-0"
        />
      </div>
      <div class="w-100 w-50-l pa2">
        <input
          bind:value={newProjectDesc}
          placeholder="Description (optional)"
          class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 outline-0"
        />
      </div>
    </div>
    <div class="mt3">
      <button
        class="bg-blue-60 white pa2 br2 bn f6 pointer hover-bg-blue-70"
        onclick={createProject}
      >
        Create
      </button>
    </div>
  </div>

  <!-- Recent projects (placeholder) -->
  <div class="bg-white br2 pa3 ba b--paper-30">
    <h2 class="f5 fw6 mb3">Recent projects</h2>
    <p class="ink-50 f6">No projects yet. Create your first one above.</p>
  </div>
</div>
