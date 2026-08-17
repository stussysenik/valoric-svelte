<script lang="ts">
  import { router, currentRoute, sidebarRoutes, type Route } from '$lib/router.js'
  import { org } from '$lib/org.js'

  let { children } = $props<{
    children?: import('svelte').Snippet
  }>()

  let activeRoute = $derived($currentRoute)

  function isActive(route: Route): boolean {
    return activeRoute === route
  }
</script>

<div class="app-shell">
  <aside class="sidebar">
    <div class="sidebar-brand">
      <span class="brand-mark">V</span>
      <div class="brand-info">
        <span class="brand-name">Valoric</span>
        <span class="brand-org">{$org.name}</span>
      </div>
    </div>
    <nav class="sidebar-nav">
      {#each sidebarRoutes as route}
        <button
          class="nav-item"
          class:active={isActive(route.id)}
          onclick={() => router.navigate(route.id)}
        >
          <span class="nav-icon">{route.icon}</span>
          <span class="nav-label">{route.label}</span>
        </button>
      {/each}
    </nav>
    <div class="sidebar-footer">
      <button class="nav-item" onclick={() => router.navigate('landing')}>
        <span class="nav-icon">↗</span>
        <span class="nav-label">Exit to site</span>
      </button>
    </div>
  </aside>
  <main class="app-main">
    {@render children?.()}
  </main>
</div>

<style>
  .app-shell {
    display: flex;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }

  .sidebar {
    width: 200px;
    background: #141414;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
  }

  .sidebar-brand {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid #2a2a2a;
  }

  .brand-mark {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    background: #5C7CFF;
    color: #fff;
    font-weight: 700;
    font-size: 0.875rem;
    border-radius: 6px;
  }

  .brand-info {
    display: flex;
    flex-direction: column;
  }

  .brand-name {
    font-size: 1rem;
    font-weight: 600;
    color: #fff;
  }

  .brand-org {
    font-size: 0.6875rem;
    color: #8C8C8C;
    font-weight: 400;
  }

  .sidebar-nav {
    display: flex;
    flex-direction: column;
    padding: 0.5rem 0.75rem;
    flex: 1;
    gap: 0.125rem;
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    padding: 0.5rem 0.75rem;
    background: transparent;
    border: none;
    border-radius: 6px;
    color: #8C8C8C;
    font-size: 0.875rem;
    cursor: pointer;
    transition: all 150ms ease;
    text-align: left;
    width: 100%;
  }

  .nav-item:hover {
    background: #2a2a2a;
    color: #fff;
  }

  .nav-item.active {
    background: #1a1a2e;
    color: #5C7CFF;
    font-weight: 500;
  }

  .nav-icon {
    font-size: 1rem;
    width: 20px;
    text-align: center;
  }

  .sidebar-footer {
    padding: 0.5rem 0.75rem;
    border-top: 1px solid #2a2a2a;
  }

  .app-main {
    flex: 1;
    overflow: auto;
    background: #F5F5F5;
  }
</style>
