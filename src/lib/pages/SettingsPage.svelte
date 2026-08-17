<script lang="ts">
  import { org } from '$lib/org.js'
  import { homeScreen, setHomeScreen, VIEW_STEPS, type HomeScreen } from '$lib/stores/view-system.js'
  import { router } from '$lib/router.js'

  let orgName = $state('Acme Corp')
  let orgSlug = $state('acme')
  let notifications = $state(true)
  let darkMode = $state(false)
  let savedFeedback = $state(false)

  let home = $derived($homeScreen)

  function setHome(screen: HomeScreen) {
    setHomeScreen(screen)
  }

  function saveSettings() {
    savedFeedback = true
    setTimeout(() => savedFeedback = false, 1500)
  }
</script>

<div class="pa4 pa5-l mw8 center">
  <h1 class="f2 fw7 mb1">Settings & View System</h1>
  <p class="ink-70 f5 mb4">Configure your workspace, default view, and home screen behavior.</p>

  <!-- View System & Home Screen Configuration -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4 shadow-sm">
    <h2 class="f5 fw6 mb2">Default Home Screen</h2>
    <p class="ink-60 f6 mb3">Choose which screen opens by default when loading Valoric (persisted locally).</p>
    
    <div class="flex flex-wrap gap2 mb3">
      <button
        class="pa3 br2 ba flex-1 tl pointer transition-all"
        class:b--blue-60={home === 'editor'}
        class:bg-blue-10={home === 'editor'}
        class:b--paper-30={home !== 'editor'}
        class:bg-white={home !== 'editor'}
        onclick={() => setHome('editor')}
      >
        <div class="flex items-center justify-between mb1">
          <span class="f5 fw6">Open Editor</span>
          {#if home === 'editor'}
            <span class="f7 bg-blue-60 white ph2 pv1 br1 fw6">Active Home</span>
          {/if}
        </div>
        <p class="f7 ink-70 mb0">Direct workspace canvas with live microkernel, instant code emit, and properties.</p>
      </button>

      <button
        class="pa3 br2 ba flex-1 tl pointer transition-all"
        class:b--blue-60={home === 'landing'}
        class:bg-blue-10={home === 'landing'}
        class:b--paper-30={home !== 'landing'}
        class:bg-white={home !== 'landing'}
        onclick={() => setHome('landing')}
      >
        <div class="flex items-center justify-between mb1">
          <span class="f5 fw6">Landing Page</span>
          {#if home === 'landing'}
            <span class="f7 bg-blue-60 white ph2 pv1 br1 fw6">Active Home</span>
          {/if}
        </div>
        <p class="f7 ink-70 mb0">Marketing pitch, free kernel showcase, and legacy jQuery comparison.</p>
      </button>

      <button
        class="pa3 br2 ba flex-1 tl pointer transition-all"
        class:b--blue-60={home === 'dashboard'}
        class:bg-blue-10={home === 'dashboard'}
        class:b--paper-30={home !== 'dashboard'}
        class:bg-white={home !== 'dashboard'}
        onclick={() => setHome('dashboard')}
      >
        <div class="flex items-center justify-between mb1">
          <span class="f5 fw6">Projects Hub</span>
          {#if home === 'dashboard'}
            <span class="f7 bg-blue-60 white ph2 pv1 br1 fw6">Active Home</span>
          {/if}
        </div>
        <p class="f7 ink-70 mb0">Multi-tenant dashboard with recent projects, team invite, and quick actions.</p>
      </button>
    </div>

    <!-- Pipeline order view preview -->
    <div class="pt3 bt b--paper-30">
      <span class="f7 fw6 ink-70 uppercase db mb2">View Pipeline Sequence (Quick navigation order)</span>
      <div class="flex flex-wrap gap1">
        {#each VIEW_STEPS as step, i}
          <button
            class="pa2 bg-paper-20 br1 bn f7 ink-80 pointer hover-bg-paper-30 flex items-center gap1"
            onclick={() => router.navigate(step.route)}
          >
            <span>{step.icon}</span>
            <span>{i + 1}. {step.label}</span>
          </button>
        {/each}
      </div>
    </div>
  </div>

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
  <div class="flex items-center gap3">
    <button
      class="bg-blue-60 white pa2 ph4 br2 bn f6 fw6 pointer hover-bg-blue-70"
      onclick={saveSettings}
    >
      Save changes
    </button>
    {#if savedFeedback}
      <span class="f6 green-600 fw6">Preferences updated ✓</span>
    {/if}
  </div>
</div>
