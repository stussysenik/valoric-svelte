<script lang="ts">
  import { currentRoute } from '$lib/router.js'
  import AppShell from '$lib/components/AppShell.svelte'
  import LandingPage from '$lib/pages/LandingPage.svelte'
  import PricingPage from '$lib/pages/PricingPage.svelte'
  import DashboardPage from '$lib/pages/DashboardPage.svelte'
  import SettingsPage from '$lib/pages/SettingsPage.svelte'
  import EditorPage from '$lib/pages/EditorPage.svelte'
  import BillingPage from '$lib/pages/BillingPage.svelte'

  let route = $derived($currentRoute)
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
