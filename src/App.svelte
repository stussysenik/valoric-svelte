<script lang="ts">
  import { router } from '$lib/router.js'
  import AppShell from '$components/AppShell.svelte'
  import LandingPage from '$pages/LandingPage.svelte'
  import PricingPage from '$pages/PricingPage.svelte'
  import DashboardPage from '$pages/DashboardPage.svelte'
  import SettingsPage from '$pages/SettingsPage.svelte'
  import EditorPage from '$pages/EditorPage.svelte'
  import BillingPage from '$pages/BillingPage.svelte'

  let route = $derived($router.current)
</script>

{#if route === 'landing'}
  <LandingPage />
{:else if route === 'pricing'}
  <PricingPage />
{:else}
  <AppShell>
    {#if route === 'dashboard'}
      <DashboardPage />
    {:else if route === 'billing'}
      <BillingPage />
    {:else if route === 'settings'}
      <SettingsPage />
    {:else}
      <EditorPage />
    {/if}
  </AppShell>
{/if}
