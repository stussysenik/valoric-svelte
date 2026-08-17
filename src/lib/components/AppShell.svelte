<script lang="ts">
  import { router, currentRoute, sidebarRoutes, type Route } from '$lib/router.js'
  import { org } from '$lib/org.js'
  import { homeScreen } from '$lib/stores/view-system.js'

  let { children } = $props<{
    children?: import('svelte').Snippet
  }>()

  let activeRoute = $derived($currentRoute)
  let home = $derived($homeScreen)
  let sidebarOpen = $state(false)

  function isActive(route: Route): boolean {
    return activeRoute === route
  }

  function navigate(route: Route) {
    router.navigate(route)
    sidebarOpen = false
  }
</script>

<!-- Mobile header -->
<header class="db dn-l fixed top-0 left-0 right-0 bg-ink-100 pa3 flex items-center justify-between z-10">
  <div class="flex items-center">
    <span class="white f4 fw6">V</span>
    <span class="white f6 ml2">{$org.name}</span>
  </div>
  <button
    class="bg-transparent white bn f4 pointer"
    onclick={() => sidebarOpen = !sidebarOpen}
    aria-label="Toggle menu"
  >
    ☰
  </button>
</header>

<!-- Mobile overlay -->
{#if sidebarOpen}
  <button
    class="fixed top-0 left-0 right-0 bottom-0 bg-black-50 z-20 dn-l bn"
    onclick={() => sidebarOpen = false}
    aria-label="Close menu"
  ></button>
{/if}

<div class="flex min-vh-100">
  <!-- Sidebar -->
  <aside
    class="bg-ink-100 w-100 w5-l fixed-l top-0 left-0 bottom-0 flex flex-column z-30"
    class:dn={!sidebarOpen}
    class:db-l={true}
  >
    <!-- Brand -->
    <div class="pa3 bb b--white-10 flex items-center justify-between">
      <div class="flex items-center">
        <span class="white f3 fw6">V</span>
        <div class="ml3">
          <div class="white f5 fw6">Valoric</div>
          <div class="ink-50 f7">{$org.name}</div>
        </div>
      </div>
      <span class="f7 bg-white-10 white-80 ph2 pv1 br1" title="Free Reactive Core">Free Core</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 pa2">
      {#each sidebarRoutes as route}
        <button
          class="w-100 tl pa2 br2 bn bg-transparent f6 pointer flex items-center justify-between"
          class:white={isActive(route.id)}
          class:o-60={!isActive(route.id)}
          class:hover-bg-white-10={!isActive(route.id)}
          onclick={() => navigate(route.id)}
        >
          <div class="flex items-center">
            <span class="f5 mr2">{route.icon}</span>
            {route.label}
          </div>
          {#if home === route.id}
            <span class="f7 blue-40" title="Configured Default Home">★</span>
          {/if}
        </button>
      {/each}
    </nav>

    <!-- Footer: Home Screen Switcher & Exit -->
    <div class="pa2 bt b--white-10">
      <button
        class="w-100 tl pa2 br2 bn bg-transparent ink-50 f6 pointer flex items-center hover-bg-white-10"
        onclick={() => navigate('landing')}
      >
        <span class="f5 mr2">↗</span>
        Exit to site
      </button>
    </div>
  </aside>

  <!-- Main content -->
  <main class="flex-1 mt3 mt0-l ml0 ml5-l bg-paper-20 overflow-auto flex flex-column">
    {@render children?.()}
  </main>
</div>
