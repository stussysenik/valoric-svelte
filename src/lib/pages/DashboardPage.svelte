<script lang="ts">
  import { router } from '$lib/router.js'
  import {
    assetGraph,
    currentOrgGuaranteed as orgStore,
    orgMembers,
    projectsForOrg,
    type Project,
    type SeatRole,
  } from '$lib/stores/asset-graph.js'
  import { pushToast } from '$lib/stores/ui-store.js'
  import { derived } from 'svelte/store'

  let showCreate = $state(false)
  let newName = $state('')
  let newDesc = $state('')
  let filterArchived = $state(false)

  let orgId = $derived($orgStore.id)
  let projects = $derived(projectsForOrg(orgId))
  let filtered = $derived($projects.filter((p) => filterArchived ? p.archived : !p.archived))
  let memberCount = $derived($orgMembers.length)
  let plan = $derived($orgStore.plan)

  function createProject() {
    if (!newName.trim()) return
    const owner = $orgMembers[0]
    if (!owner) return
    assetGraph.createProject(orgId, newName.trim(), newDesc.trim(), owner.id)
    pushToast(`Project "${newName.trim()}" created`, 'success')
    newName = ''
    newDesc = ''
    showCreate = false
  }

  function archiveProject(p: Project) {
    const owner = $orgMembers[0]
    if (!owner) return
    assetGraph.archiveProject(orgId, p.id, owner.id)
    pushToast(`"${p.name}" archived`, 'info')
  }

  function openProject(p: Project) {
    router.navigate('editor')
  }
</script>

<div class="pa4 l:pa5 mw8 center">
  <!-- Header -->
  <div class="flex items-center justify-between mb4 flex-wrap gap3">
    <div>
      <h1 class="f2 l:f1 fw7 mb0">{$orgStore.name}</h1>
      <p class="ink-50 f6">{memberCount} seats · {plan} plan · {$projects.length} projects</p>
    </div>
    <div class="flex gap2">
      <button class="bg-white pa2 ph3 br2 ba b--paper-40 f6 pointer hover-bg-paper-20 transition-all" onclick={() => router.navigate('billing')}>
        Manage plan
      </button>
      <button class="bg-blue-60 white pa2 ph3 br2 bn f6 fw6 pointer hover-bg-blue-70 transition-all" onclick={() => showCreate = true}>
        + New project
      </button>
    </div>
  </div>

  <!-- Metrics row -->
  <div class="flex flex-wrap mb4 gap3">
    <div class="w-100 m:w-50 l:w-25 flex-1">
      <div class="bg-white br2 pa3 l:pa4 ba b--paper-30 shadow-1">
        <div class="f2 l:f1 fw7">{$projects.filter(p => !p.archived).length}</div>
        <div class="f7 ink-50">Active projects</div>
      </div>
    </div>
    <div class="w-100 m:w-50 l:w-25 flex-1">
      <div class="bg-white br2 pa3 l:pa4 ba b--paper-30 shadow-1">
        <div class="f2 l:f1 fw7">{$projects.reduce((acc, p) => acc + p.outputs.length, 0)}</div>
        <div class="f7 ink-50">Total outputs</div>
      </div>
    </div>
    <div class="w-100 m:w-50 l:w-25 flex-1">
      <div class="bg-white br2 pa3 l:pa4 ba b--paper-30 shadow-1">
        <div class="f2 l:f1 fw7">{$projects.reduce((acc, p) => acc + p.graphs.length, 0)}</div>
        <div class="f7 ink-50">Graphs</div>
      </div>
    </div>
    <div class="w-100 m:w-50 l:w-25 flex-1">
      <div class="bg-white br2 pa3 l:pa4 ba b--paper-30 shadow-1">
        <div class="f2 l:f1 fw7">{memberCount}</div>
        <div class="f7 ink-50">Team seats</div>
      </div>
    </div>
  </div>

  <!-- Create project inline -->
  {#if showCreate}
    <div class="bg-white br2 pa3 ba b--blue-200 mb4 shadow-2">
      <h3 class="f5 fw6 mb2">Create project</h3>
      <div class="flex flex-wrap gap2">
        <input bind:value={newName} placeholder="Project name" class="pa2 br2 ba b--paper-40 f6 outline-0 flex-1 min-w4" onkeydown={(e) => e.key === 'Enter' && createProject()} />
        <input bind:value={newDesc} placeholder="Description (optional)" class="pa2 br2 ba b--paper-40 f6 outline-0 flex-2 min-w4" onkeydown={(e) => e.key === 'Enter' && createProject()} />
        <button class="bg-blue-60 white pa2 ph3 br2 bn f6 fw6 pointer hover-bg-blue-70 transition-all" onclick={createProject}>Create</button>
        <button class="bg-paper-20 pa2 ph3 br2 bn f6 pointer hover-bg-paper-30 transition-all" onclick={() => showCreate = false}>Cancel</button>
      </div>
    </div>
  {/if}

  <!-- Filter -->
  <div class="flex items-center justify-between mb3">
    <h2 class="f5 fw6">
      {filterArchived ? 'Archived' : 'Active'} projects
      <span class="ink-50 f7">({filtered.length})</span>
    </h2>
    <button class="f7 ink-50 bn bg-transparent pointer underline hover-blue-60 transition-all" onclick={() => filterArchived = !filterArchived}>
      {filterArchived ? 'Show active' : 'Show archived'}
    </button>
  </div>

  <!-- Project grid -->
  {#if filtered.length > 0}
    <div class="flex flex-wrap gap3">
      {#each filtered as p (p.id)}
        <div class="w-100 m:w-50 l:w-33 flex-1">
          <div class="bg-white br2 pa3 ba b--paper-30 h-100 flex flex-column justify-between pointer hover-bg-paper-10 hover-shadow-2 hover-translate-y--1 transition-all shadow-1" role="button" tabindex="0" onclick={() => openProject(p)} onkeydown={(e) => e.key === 'Enter' && openProject(p)}>
            <div>
              <div class="flex items-center justify-between mb1">
                <h3 class="f5 fw6">{p.name}</h3>
                {#if p.archived}
                  <span class="f7 bg-paper-20 ink-50 ph2 pv1 br1">Archived</span>
                {/if}
              </div>
              <p class="ink-50 f7 mb2 lh-copy">{p.description || 'No description'}</p>
            </div>
            <div class="flex items-center gap2 f7 ink-50">
              <span>{p.graphs.length} graphs</span>
              <span>·</span>
              <span>{p.outputs.length} outputs</span>
              {#if !p.archived}
                <button class="ml-auto f7 red-60 bn bg-transparent pointer hover-red-70 transition-all" onclick={(e) => { e.stopPropagation(); archiveProject(p); }}>Archive</button>
              {/if}
            </div>
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <div class="bg-white br2 pa4 ba b--paper-30 tc shadow-1">
      <p class="ink-50 f6 mb2">{filterArchived ? 'No archived projects' : 'No active projects yet'}</p>
      {#if !filterArchived}
        <button class="bg-blue-60 white pa2 ph3 br2 bn f6 fw6 pointer hover-bg-blue-70 transition-all" onclick={() => showCreate = true}>
          Create your first project
        </button>
      {/if}
    </div>
  {/if}

  <!-- Quick actions -->
  <div class="mt5 bt b--paper-30 pt4">
    <h2 class="f5 fw6 mb3">Quick actions</h2>
    <div class="flex flex-wrap gap2">
      <button class="bg-white pa2 ph3 br2 ba b--paper-30 f6 pointer hover-bg-paper-20 transition-all" onclick={() => router.navigate('settings')}>
        Team settings
      </button>
      <button class="bg-white pa2 ph3 br2 ba b--paper-30 f6 pointer hover-bg-paper-20 transition-all" onclick={() => router.navigate('billing')}>
        Manage billing
      </button>
      <button class="bg-white pa2 ph3 br2 ba b--paper-30 f6 pointer hover-bg-paper-20 transition-all" onclick={() => router.navigate('editor')}>
        Open editor
      </button>
    </div>
  </div>
</div>
