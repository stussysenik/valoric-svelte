<script lang="ts">
  import { assetGraph, currentOrgGuaranteed as orgStore, orgMembers, type MemberId, type SeatRole } from '$lib/stores/asset-graph.js'
  import { pushToast } from '$lib/stores/ui-store.js'
  import { homeScreen, setHomeScreen, type HomeScreen } from '$lib/stores/view-system.js'

  let orgName = $state($orgStore.name)
  let orgSlug = $state($orgStore.slug)
  let inviteEmail = $state('')
  let inviteRole = $state<SeatRole>('editor')
  let saved = $state(false)

  let members = $derived($orgMembers)
  let home = $derived($homeScreen)

  function saveOrg() {
    assetGraph.updateSettings({ name: orgName, slug: orgSlug })
    saved = true
    pushToast('Organization settings saved', 'success')
    setTimeout(() => saved = false, 1500)
  }

  function invite() {
    if (!inviteEmail.trim()) return
    const success = assetGraph.inviteByEmail(inviteEmail.trim(), inviteRole)
    if (success) {
      pushToast(`Invited ${inviteEmail.trim()}`, 'success')
      inviteEmail = ''
    } else {
      pushToast('Member already exists', 'error')
    }
  }

  function removeMember(id: MemberId) {
    const orgId = $orgStore.id
    const actor = $orgStore.members[0]?.id ?? ('' as MemberId)
    assetGraph.removeMember(orgId, id, actor)
    pushToast('Member removed', 'info')
  }

  function changeRole(id: MemberId, role: SeatRole) {
    assetGraph.setRole(id, role)
    pushToast('Role updated', 'success')
  }

  function setHome(screen: HomeScreen) {
    setHomeScreen(screen)
    pushToast(`Home screen set to ${screen}`, 'success')
  }

  function copyInvite() {
    const url = typeof window !== 'undefined' ? `${window.location.origin}#/${$orgStore.inviteCode ?? ''}` : '';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        pushToast('Invite link copied', 'success')
      }).catch(() => {
        pushToast('Failed to copy', 'error')
      })
    }
  }
</script>

<div class="pa4 l:pa5 mw8 center">
  <h1 class="f2 l:f1 fw7 mb1">Settings</h1>
  <p class="ink-70 f5 mb4 lh-copy">Organization, team, and workspace preferences.</p>

  <!-- Home screen preference -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4 shadow-1">
    <h2 class="f5 fw6 mb2">Home screen</h2>
    <p class="ink-50 f7 mb3">Choose what opens when you visit Valoric.</p>
    <div class="flex flex-wrap gap2">
      {#each [['landing', 'Landing Page'], ['editor', 'Editor'], ['dashboard', 'Projects Hub']] as [id, label]}
        <button
          class="pa2 ph3 br2 ba f6 pointer flex-1 transition-all"
          class:b--blue-60={home === id}
          class:bg-blue-10={home === id}
          class:blue-70={home === id}
          class:b--paper-30={home !== id}
          class:bg-white={home !== id}
          class:ink-70={home !== id}
          onclick={() => setHome(id as HomeScreen)}
        >
          {home === id ? '★ ' : ''}{label}
        </button>
      {/each}
    </div>
  </div>

  <!-- Organization -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4 shadow-1">
    <h2 class="f5 fw6 mb3">Organization</h2>
    <div class="flex flex-wrap gap3 mb3">
      <div class="w-100 l:w-50 flex-1">
        <label for="org-name" class="f7 ink-50 db mb1">Name</label>
        <input id="org-name" bind:value={orgName} class="w-100 pa2 br2 ba b--paper-40 f6 outline-0 focus-b--blue-60 transition-all" />
      </div>
      <div class="w-100 l:w-50 flex-1">
        <label for="org-slug" class="f7 ink-50 db mb1">Slug</label>
        <input id="org-slug" bind:value={orgSlug} class="w-100 pa2 br2 ba b--paper-40 f6 outline-0 focus-b--blue-60 transition-all" />
      </div>
    </div>
    {#if $orgStore.domain}
      <div class="mb3">
        <span class="f7 ink-50 db mb1">Custom domain</span>
        <div class="flex items-center gap2">
          <span class="f6 mono">{$orgStore.domain}</span>
          <span class="f7 bg-green-10 green-70 ph2 pv1 br1">Verified</span>
        </div>
      </div>
    {/if}
    <div class="flex items-center gap3">
      <button class="bg-blue-60 white pa2 ph3 br2 bn f6 fw6 pointer hover-bg-blue-70 transition-all" onclick={saveOrg}>Save</button>
      {#if saved}
        <span class="f6 green-70 fw6">Saved ✓</span>
      {/if}
    </div>
  </div>

  <!-- Team members -->
  <div class="bg-white br2 pa3 ba b--paper-30 mb4 shadow-1">
    <h2 class="f5 fw6 mb3">Team members <span class="ink-50 f7">({members.length})</span></h2>
    <div class="overflow-x-auto">
      <table class="w-100 f6 collapse">
        <thead>
          <tr class="bg-paper-20">
            <th class="tl pa2 f7">Email</th>
            <th class="tl pa2 f7">Role</th>
            <th class="tl pa2 f7 dn l:db">Joined</th>
            <th class="tr pa2 f7">Actions</th>
          </tr>
        </thead>
        <tbody>
          {#each members as m (m.id)}
            <tr class="bt b--paper-30">
              <td class="pa2">{m.email}</td>
              <td class="pa2">
                <select
                  value={m.role}
                  onchange={(e) => changeRole(m.id, e.currentTarget.value as SeatRole)}
                  class="pa1 br1 ba b--paper-40 f7 outline-0"
                >
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                </select>
              </td>
              <td class="pa2 ink-50 dn l:db">{new Date(m.joinedAt).toLocaleDateString()}</td>
              <td class="pa2 tr">
                {#if m.role !== 'owner'}
                  <button class="f7 red-60 bn bg-transparent pointer hover-red-70 transition-all" onclick={() => removeMember(m.id)}>Remove</button>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Invite -->
    <div class="bt b--paper-30 pt3">
      <h3 class="f6 fw6 mb2">Invite member</h3>
      <div class="flex flex-wrap gap2">
        <input
          bind:value={inviteEmail}
          placeholder="colleague@company.com"
          type="email"
          class="pa2 br2 ba b--paper-40 f6 outline-0 flex-1 min-w4"
          onkeydown={(e) => e.key === 'Enter' && invite()}
        />
        <select bind:value={inviteRole} class="pa2 br2 ba b--paper-40 f6 outline-0">
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
          <option value="viewer">Viewer</option>
        </select>
        <button class="bg-blue-60 white pa2 ph3 br2 bn f6 fw6 pointer hover-bg-blue-70 transition-all" onclick={invite}>Invite</button>
      </div>
      {#if $orgStore.inviteCode}
        <button class="mt2 f7 ink-50 bn bg-transparent pointer underline hover-blue-60 transition-all" onclick={copyInvite}>
          Copy invite link
        </button>
      {/if}
    </div>
  </div>

  <!-- Preferences -->
  <div class="bg-white br2 pa3 ba b--paper-30 shadow-1">
    <h2 class="f5 fw6 mb3">Workspace preferences</h2>
    <div class="flex items-center justify-between mb2">
      <div>
        <p class="f6 fw6 mb0">Default editor view</p>
        <p class="ink-50 f7">What to show when opening the editor</p>
      </div>
      <span class="f7 bg-paper-20 ink-50 ph2 pv1 br1">Visual</span>
    </div>
    <div class="flex items-center justify-between">
      <div>
        <p class="f6 fw6 mb0">Auto-save</p>
        <p class="ink-50 f7">Save to local ledger on every change</p>
      </div>
      <span class="f7 bg-green-10 green-70 ph2 pv1 br1">On</span>
    </div>
  </div>
</div>
