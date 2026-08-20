<script lang="ts">
  import { router, currentRoute, sidebarRoutes, type Route } from '$lib/router.js'
  import { currentOrgGuaranteed as orgStore } from '$lib/stores/asset-graph.js'
  import { homeScreen } from '$lib/stores/view-system.js'
  import { toasts, dismissToast } from '$lib/stores/ui-store.js'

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
<header class="fixed top-0 left-0 right-0 bg-ink-100 pa3 l:ph4 flex items-center justify-between z-30 shadow-2">
  <div class="flex items-center">
    <span class="white f4 fw6">V</span>
    <span class="white f6 ml2">{$orgStore.name}</span>
  </div>
  <button
    class="bg-transparent white bn f4 pointer"
    onclick={() => sidebarOpen = !sidebarOpen}
    aria-label="Toggle menu"
  >
    {sidebarOpen ? '✕' : '☰'}
  </button>
</header>

<!-- Mobile overlay -->
{#if sidebarOpen}
  <button
    class="fixed top-0 left-0 right-0 bottom-0 bg-black-50 z-20 l:dn bn"
    onclick={() => sidebarOpen = false}
    aria-label="Close menu"
  ></button>
{/if}

<div class="flex min-vh-100">
  <!-- Sidebar -->
  <aside
    class="bg-ink-100 w5 fixed top-0 left-0 bottom-0 flex flex-column z-30 transition-transform"
    class:dn={!sidebarOpen}
    class:db={sidebarOpen}
  >
    <!-- Brand -->
    <div class="pa3 bb b--white-10 flex items-center justify-between">
      <div class="flex items-center">
        <span class="white f3 fw6">V</span>
        <div class="ml3">
          <div class="white f5 fw6">Valoric</div>
          <div class="ink-50 f7">{$orgStore.name}</div>
        </div>
      </div>
      <span class="f7 bg-white-10 white ph2 pv1 br1 tracked" title="Free Reactive Core">{$orgStore.plan}</span>
    </div>

    <!-- Nav -->
    <nav class="flex-1 pa2 overflow-y-auto">
      {#each sidebarRoutes as route}
        <button
          class="w-100 tl pa2 br2 bn bg-transparent f6 pointer flex items-center justify-between transition-all"
          class:white={isActive(route.id)}
          class:bg-white-10={isActive(route.id)}
          class:o-60={!isActive(route.id)}
          class:hover-bg-white-10={!isActive(route.id)}
          class:hover-o-100={!isActive(route.id)}
          onclick={() => navigate(route.id)}
        >
          <div class="flex items-center">
            <span class="f5 mr2">{route.icon}</span>
            {route.label}
          </div>
          {#if home === route.id}
            <span class="f7 blue-40" title="Default Home">★</span>
          {/if}
        </button>
      {/each}
    </nav>

    <!-- Footer -->
    <div class="pa2 bt b--white-10">
      <button
        class="w-100 tl pa2 br2 bn bg-transparent ink-50 f6 pointer flex items-center hover-bg-white-10 hover-o-100 transition-all"
        onclick={() => navigate('landing')}
      >
        <span class="f5 mr2">↗</span>
        Exit to site
      </button>
    </div>
  </aside>

  <!-- Main content -->
  <main class="flex-1 mt4 l:mt0 ml0 l:ml8 bg-paper-20 overflow-auto flex flex-column">
    {@render children?.()}
  </main>
</div>

<!-- Toast container -->
<div class="fixed bottom-4 right-4 z-50 flex flex-column gap2">
  {#each $toasts as toast (toast.id)}
    <div
      class="pa2 pl3 pr3 br2 shadow-3 f6 flex items-center gap2 white"
      class:bg-green-600={toast.type === 'success'}
      class:bg-red-600={toast.type === 'error'}
      class:bg-ink-100={toast.type === 'info'}
    >
      <span>{toast.message}</span>
      <button class="bg-transparent white bn f7 pointer ml2 o-70 hover-o-100 transition-all" onclick={() => dismissToast(toast.id)}>✕</button>
    </div>
  {/each}
</div>
