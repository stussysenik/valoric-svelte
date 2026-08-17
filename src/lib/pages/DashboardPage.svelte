<script lang="ts">
  import { assetGraph, currentOrg, organizations, projectsForOrg, auditForOrg } from '$stores/asset-graph.js'
  import { router } from '$lib/router.js'
  import { get } from 'svelte/store'
  import type { MemberId, Project, Output, AuditEntry, SeatRole } from '$lib/core/asset-graph.js'

  // --- Local UI state ---
  let newOrgName = $state('')
  let newOrgEmail = $state('')
  let inviteEmail = $state('')
  let inviteRole = $state<SeatRole>('editor')
  let newProjectName = $state('')
  let newProjectDesc = $state('')
  let selectedProjectId = $state<string | null>(null)
  let activeTab = $state<'members' | 'projects' | 'audit'>('members')

  // --- Derived ---
  let org = $derived($currentOrg)
  let projects = $derived(org ? get(projectsForOrg(org.id)) : [])
  let auditEntries = $derived(org ? get(auditForOrg(org.id)) : [])

  let selectedProject = $derived(
    projects.find((p) => p.id === selectedProjectId) ?? null,
  )

  let memberEmailMap = $derived.by(() => {
    if (!org) return new Map<MemberId, string>()
    const m = new Map<MemberId, string>()
    for (const member of org.members) m.set(member.id, member.email)
    return m
  })

  // --- Actions ---
  function createOrg() {
    if (!newOrgName.trim() || !newOrgEmail.trim()) return
    assetGraph.createOrg(newOrgName.trim(), newOrgEmail.trim())
    newOrgName = ''
    newOrgEmail = ''
  }

  function inviteMember() {
    if (!org || !inviteEmail.trim()) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.inviteMember(org.id, inviteEmail.trim(), inviteRole, actorId)
    inviteEmail = ''
    inviteRole = 'editor'
  }

  function removeMember(memberId: MemberId) {
    if (!org) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.removeMember(org.id, memberId, actorId)
  }

  function changeMemberRole(memberId: MemberId, role: SeatRole) {
    if (!org) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.changeRole(org.id, memberId, role, actorId)
  }

  function createProject() {
    if (!org || !newProjectName.trim()) return
    const actorId = org.members[0]?.id ?? ''
    const projectId = assetGraph.createProject(org.id, newProjectName.trim(), newProjectDesc.trim(), actorId)
    newProjectName = ''
    newProjectDesc = ''
    selectedProjectId = projectId
    activeTab = 'projects'
  }

  function archiveProject(projectId: string) {
    if (!org) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.archiveProject(org.id, projectId, actorId)
  }

  function restoreProject(projectId: string) {
    if (!org) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.restoreProject(org.id, projectId, actorId)
  }

  function addGraph(projectId: string, name: string) {
    if (!org) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.createGraph(org.id, projectId, name, actorId)
  }

  function changeOutputStatus(projectId: string, outputId: string, status: Output['status']) {
    if (!org) return
    const actorId = org.members[0]?.id ?? ''
    assetGraph.changeOutputStatus(org.id, projectId, outputId, status, actorId)
  }

  function formatTime(ts: number): string {
    const d = new Date(ts)
    const now = Date.now()
    const diff = now - ts
    if (diff < 60_000) return 'just now'
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  function actorName(entry: AuditEntry): string {
    const map = memberEmailMap
    return map.get(entry.actor) ?? 'unknown'
  }

  const ROLE_LABELS: Record<SeatRole, string> = {
    owner: 'Owner',
    admin: 'Admin',
    editor: 'Editor',
    viewer: 'Viewer',
  }

  const OUTPUT_STATUSES: Output['status'][] = ['draft', 'review', 'approved', 'shipped']

  function statusColor(status: Output['status']): string {
    switch (status) {
      case 'draft': return '#575757'
      case 'review': return '#B8860B'
      case 'approved': return '#0A66C2'
      case 'shipped': return '#14AE5C'
    }
  }

  function statusBg(status: Output['status']): string {
    switch (status) {
      case 'draft': return '#F5F5F5'
      case 'review': return '#FFF8E0'
      case 'approved': return '#EDF5FF'
      case 'shipped': return '#E8F8EF'
    }
  }

  function planColor(plan: string): string {
    switch (plan) {
      case 'free': return '#8C8C8C'
      case 'pro': return '#5C7CFF'
      case 'business': return '#0A66C2'
      case 'managed': return '#7A5600'
      default: return '#8C8C8C'
    }
  }

  function planBg(plan: string): string {
    switch (plan) {
      case 'free': return '#F5F5F5'
      case 'pro': return '#EDF5FF'
      case 'business': return '#DCEBFF'
      case 'managed': return '#FFF8E6'
      default: return '#F5F5F5'
    }
  }
</script>

<div class="dashboard">
  {#if !org}
    <!-- Empty state: create organization -->
    <div class="empty-state">
      <div class="empty-card">
        <div class="empty-icon">V</div>
        <h1>Welcome to Valoric</h1>
        <p class="empty-sub">Create your organization to start building. Your data stays local-first.</p>
        <form class="create-org-form" onsubmit={(e) => { e.preventDefault(); createOrg() }}>
          <div class="field">
            <label for="org-name">Organization name</label>
            <input id="org-name" type="text" bind:value={newOrgName} placeholder="Acme Corp" />
          </div>
          <div class="field">
            <label for="org-email">Your email</label>
            <input id="org-email" type="email" bind:value={newOrgEmail} placeholder="you@acme.com" />
          </div>
          <button class="btn-primary" type="submit" disabled={!newOrgName.trim() || !newOrgEmail.trim()}>
            Create organization
          </button>
        </form>
      </div>
    </div>
  {:else}
    <!-- Org header -->
    <header class="dash-header">
      <div class="org-info">
        <div class="org-name-row">
          <h1>{org.name}</h1>
          <span class="plan-badge" style:color={planColor(org.plan)} style:background={planBg(org.plan)}>
            {org.plan}
          </span>
        </div>
        <div class="org-meta">
          <span>{org.members.length} member{org.members.length !== 1 ? 's' : ''}</span>
          <span class="dot">·</span>
          <span>{projects.length} project{projects.length !== 1 ? 's' : ''}</span>
          <span class="dot">·</span>
          <span>{org.plan === 'free' ? 'Free plan' : `${org.seats} seats`}</span>
        </div>
      </div>
      <button class="btn-primary" onclick={() => router.navigate('editor')}>
        + New project
      </button>
    </header>

    <!-- Tab nav -->
    <nav class="tab-nav">
      <button class="tab" class:active={activeTab === 'members'} onclick={() => activeTab = 'members'}>
        Members
        <span class="tab-count">{org.members.length}</span>
      </button>
      <button class="tab" class:active={activeTab === 'projects'} onclick={() => activeTab = 'projects'}>
        Projects
        <span class="tab-count">{projects.length}</span>
      </button>
      <button class="tab" class:active={activeTab === 'audit'} onclick={() => activeTab = 'audit'}>
        Audit log
        <span class="tab-count">{auditEntries.length}</span>
      </button>
    </nav>

    <!-- Members tab -->
    {#if activeTab === 'members'}
      <div class="tab-content">
        <!-- Invite form -->
        <section class="panel">
          <div class="panel-header">
            <h3>Invite member</h3>
          </div>
          <form class="invite-form" onsubmit={(e) => { e.preventDefault(); inviteMember() }}>
            <input
              type="email"
              bind:value={inviteEmail}
              placeholder="colleague@company.com"
              class="invite-input"
            />
            <select bind:value={inviteRole} class="role-select">
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </select>
            <button class="btn-primary" type="submit" disabled={!inviteEmail.trim()}>
              Invite
            </button>
          </form>
        </section>

        <!-- Members list -->
        <section class="panel">
          <div class="panel-header">
            <h3>Team members</h3>
          </div>
          <ul class="member-list">
            {#each org.members as member (member.id)}
              <li class="member-row">
                <div class="member-avatar">
                  {member.email.slice(0, 1).toUpperCase()}
                </div>
                <div class="member-info">
                  <span class="member-email">{member.email}</span>
                  <span class="member-joined">{formatTime(member.joinedAt)}</span>
                </div>
                <select
                  value={member.role}
                  class="role-select"
                  onchange={(e) => changeMemberRole(member.id, (e.target as HTMLSelectElement).value as SeatRole)}
                >
                  <option value="viewer">Viewer</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
                {#if member.role !== 'owner'}
                  <button class="btn-icon" onclick={() => removeMember(member.id)} title="Remove member">
                    ×
                  </button>
                {/if}
              </li>
            {/each}
          </ul>
        </section>
      </div>
    {/if}

    <!-- Projects tab -->
    {#if activeTab === 'projects'}
      <div class="tab-content">
        <!-- Create project form -->
        <section class="panel">
          <div class="panel-header">
            <h3>New project</h3>
          </div>
          <form class="create-project-form" onsubmit={(e) => { e.preventDefault(); createProject() }}>
            <div class="form-row">
              <div class="field">
                <label for="proj-name">Name</label>
                <input id="proj-name" type="text" bind:value={newProjectName} placeholder="Landing page" />
              </div>
              <div class="field">
                <label for="proj-desc">Description</label>
                <input id="proj-desc" type="text" bind:value={newProjectDesc} placeholder="Q3 campaign" />
              </div>
            </div>
            <button class="btn-primary" type="submit" disabled={!newProjectName.trim()}>
              Create project
            </button>
          </form>
        </section>

        <!-- Projects list -->
        {#if projects.length === 0}
          <div class="empty-projects">
            <p>No projects yet. Create your first one above.</p>
          </div>
        {:else}
          <div class="projects-list">
            {#each projects as project (project.id)}
              <div class="project-card" class:archived={project.archived}>
                <div class="project-header">
                  <button
                    class="project-name-btn"
                    onclick={() => selectedProjectId = selectedProjectId === project.id ? null : project.id}
                  >
                    <span class="project-name">{project.name}</span>
                    {#if project.archived}
                      <span class="archived-badge">Archived</span>
                    {/if}
                  </button>
                  <div class="project-actions">
                    {#if project.archived}
                      <button class="btn-text" onclick={() => restoreProject(project.id)}>Restore</button>
                    {:else}
                      <button class="btn-text danger" onclick={() => archiveProject(project.id)}>Archive</button>
                    {/if}
                  </div>
                </div>
                {#if project.description}
                  <p class="project-desc">{project.description}</p>
                {/if}
                <div class="project-stats">
                  <span>{project.graphs.length} graph{project.graphs.length !== 1 ? 's' : ''}</span>
                  <span class="dot">·</span>
                  <span>{project.outputs.length} output{project.outputs.length !== 1 ? 's' : ''}</span>
                </div>

                <!-- Expanded: graphs + outputs -->
                {#if selectedProjectId === project.id}
                  <div class="project-detail">
                    <!-- Graphs -->
                    <div class="detail-section">
                      <h4>Graphs</h4>
                      {#if project.graphs.length === 0}
                        <p class="muted">No graphs yet.</p>
                      {:else}
                        <ul class="graph-list">
                          {#each project.graphs as graph (graph.id)}
                            <li class="graph-row">
                              <span class="graph-name">{graph.name}</span>
                              <span class="graph-version">v{graph.version}</span>
                              <span class="graph-time">{formatTime(graph.updatedAt)}</span>
                            </li>
                          {/each}
                        </ul>
                      {/if}
                      <button
                        class="btn-text"
                        onclick={() => {
                          const name = prompt('Graph name:')
                          if (name) addGraph(project.id, name)
                        }}
                      >
                        + Add graph
                      </button>
                    </div>

                    <!-- Outputs -->
                    <div class="detail-section">
                      <h4>Outputs</h4>
                      {#if project.outputs.length === 0}
                        <p class="muted">No outputs yet.</p>
                      {:else}
                        <ul class="output-list">
                          {#each project.outputs as output (output.id)}
                            <li class="output-row">
                              <span class="output-format">{output.format.toUpperCase()}</span>
                              <span class="output-version">v{output.graphVersion}</span>
                              <select
                                value={output.status}
                                class="status-select"
                                style:color={statusColor(output.status)}
                                style:background={statusBg(output.status)}
                                onchange={(e) => changeOutputStatus(project.id, output.id, (e.target as HTMLSelectElement).value as Output['status'])}
                              >
                                {#each OUTPUT_STATUSES as s}
                                  <option value={s}>{s}</option>
                                {/each}
                              </select>
                              <span class="output-time">{formatTime(output.createdAt)}</span>
                            </li>
                          {/each}
                        </ul>
                      {/if}
                    </div>
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {/if}

    <!-- Audit tab -->
    {#if activeTab === 'audit'}
      <div class="tab-content">
        <section class="panel">
          <div class="panel-header">
            <h3>Audit trail</h3>
          </div>
          {#if auditEntries.length === 0}
            <p class="muted">No activity yet.</p>
          {:else}
            <ul class="audit-list">
              {#each [...auditEntries].reverse() as entry (entry.id)}
                <li class="audit-row">
                  <span class="audit-action">{entry.action}</span>
                  <span class="audit-actor">{actorName(entry)}</span>
                  <span class="audit-time">{formatTime(entry.timestamp)}</span>
                </li>
              {/each}
            </ul>
          {/if}
        </section>
      </div>
    {/if}
  {/if}
</div>

<style>
  .dashboard {
    padding: 2rem;
    max-width: 880px;
    margin: 0 auto;
  }

  /* --- Empty state --- */
  .empty-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 60vh;
  }

  .empty-card {
    text-align: center;
    max-width: 360px;
  }

  .empty-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    margin: 0 auto 1.5rem;
    background: #5C7CFF;
    color: #fff;
    font-weight: 700;
    font-size: 1.25rem;
    border-radius: 12px;
  }

  .empty-card h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.5rem;
  }

  .empty-sub {
    font-size: 0.875rem;
    color: #8C8C8C;
    margin: 0 0 2rem;
    line-height: 1.5;
  }

  .create-org-form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    text-align: left;
  }

  /* --- Header --- */
  .dash-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 1.5rem;
  }

  .org-info {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
  }

  .org-name-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .org-name-row h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #141414;
    margin: 0;
  }

  .plan-badge {
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.125rem 0.5rem;
    border-radius: 4px;
  }

  .org-meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8125rem;
    color: #8C8C8C;
  }

  .dot {
    color: #CFCFCF;
  }

  /* --- Buttons --- */
  .btn-primary {
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #fff;
    background: #5C7CFF;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    transition: background 150ms ease;
  }

  .btn-primary:hover {
    background: #4A6AE8;
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .btn-text {
    padding: 0.25rem 0.5rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #5C7CFF;
    background: transparent;
    border: none;
    border-radius: 4px;
    cursor: pointer;
  }

  .btn-text:hover {
    background: #EDF5FF;
  }

  .btn-text.danger {
    color: #E5484D;
  }

  .btn-text.danger:hover {
    background: #FDECEB;
  }

  .btn-icon {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    color: #8C8C8C;
    background: transparent;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .btn-icon:hover {
    color: #E5484D;
    background: #FDECEB;
  }

  /* --- Tab nav --- */
  .tab-nav {
    display: flex;
    gap: 0.25rem;
    margin-bottom: 1.5rem;
    border-bottom: 1px solid #EBEBEB;
  }

  .tab {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    padding: 0.625rem 1rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: #8C8C8C;
    background: transparent;
    border: none;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .tab:hover {
    color: #141414;
  }

  .tab.active {
    color: #5C7CFF;
    border-bottom-color: #5C7CFF;
  }

  .tab-count {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #BDBDBD;
    background: #F5F5F5;
    padding: 0.0625rem 0.375rem;
    border-radius: 8px;
  }

  .tab.active .tab-count {
    color: #5C7CFF;
    background: #EDF5FF;
  }

  /* --- Tab content --- */
  .tab-content {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
  }

  /* --- Panels --- */
  .panel {
    padding: 1.25rem;
    background: #fff;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
  }

  .panel-header {
    margin-bottom: 1rem;
  }

  .panel-header h3 {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #141414;
    margin: 0;
  }

  /* --- Forms --- */
  .field {
    margin-bottom: 0.75rem;
  }

  .field label {
    display: block;
    font-size: 0.75rem;
    font-weight: 500;
    color: #575757;
    margin-bottom: 0.25rem;
  }

  .field input {
    width: 100%;
    padding: 0.375rem 0.625rem;
    font-size: 0.875rem;
    color: #141414;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    outline: none;
  }

  .field input:focus {
    border-color: #5C7CFF;
  }

  .invite-form {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  .invite-input {
    flex: 1;
    padding: 0.375rem 0.625rem;
    font-size: 0.875rem;
    color: #141414;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    outline: none;
  }

  .invite-input:focus {
    border-color: #5C7CFF;
  }

  .role-select {
    padding: 0.375rem 0.625rem;
    font-size: 0.875rem;
    color: #141414;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    outline: none;
    cursor: pointer;
  }

  .role-select:focus {
    border-color: #5C7CFF;
  }

  .create-project-form .form-row {
    display: flex;
    gap: 1rem;
  }

  .create-project-form .form-row .field {
    flex: 1;
    margin-bottom: 1rem;
  }

  /* --- Member list --- */
  .member-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .member-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.5rem;
    border-radius: 6px;
    transition: background 150ms ease;
  }

  .member-row:hover {
    background: #F5F5F5;
  }

  .member-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    font-size: 0.875rem;
    font-weight: 600;
    color: #5C7CFF;
    background: #EDF5FF;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .member-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .member-email {
    font-size: 0.875rem;
    font-weight: 500;
    color: #141414;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .member-joined {
    font-size: 0.6875rem;
    color: #8C8C8C;
  }

  /* --- Projects list --- */
  .projects-list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
  }

  .project-card {
    padding: 1.25rem;
    background: #fff;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
    transition: all 150ms ease;
  }

  .project-card:hover {
    border-color: #D0D0D0;
  }

  .project-card.archived {
    opacity: 0.7;
  }

  .project-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 0.375rem;
  }

  .project-name-btn {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
  }

  .project-name {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #141414;
  }

  .archived-badge {
    font-size: 0.625rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #8C8C8C;
    background: #F5F5F5;
    padding: 0.125rem 0.375rem;
    border-radius: 4px;
  }

  .project-actions {
    display: flex;
    gap: 0.25rem;
  }

  .project-desc {
    font-size: 0.8125rem;
    color: #8C8C8C;
    margin: 0 0 0.5rem;
  }

  .project-stats {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.75rem;
    color: #BDBDBD;
  }

  /* --- Project detail --- */
  .project-detail {
    margin-top: 1rem;
    padding-top: 1rem;
    border-top: 1px solid #EBEBEB;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .detail-section h4 {
    font-size: 0.8125rem;
    font-weight: 600;
    color: #575757;
    margin: 0 0 0.5rem;
  }

  .muted {
    font-size: 0.8125rem;
    color: #BDBDBD;
    margin: 0;
  }

  .graph-list, .output-list {
    list-style: none;
    padding: 0;
    margin: 0 0 0.5rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .graph-row, .output-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.375rem 0.5rem;
    font-size: 0.8125rem;
    color: #141414;
    background: #F5F5F5;
    border-radius: 4px;
  }

  .graph-name {
    flex: 1;
    font-weight: 500;
  }

  .graph-version, .output-version {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #5C7CFF;
    background: #EDF5FF;
    padding: 0.0625rem 0.375rem;
    border-radius: 4px;
  }

  .graph-time, .output-time {
    font-size: 0.6875rem;
    color: #8C8C8C;
  }

  .output-format {
    font-size: 0.6875rem;
    font-weight: 600;
    color: #575757;
    background: #E0E0E0;
    padding: 0.0625rem 0.375rem;
    border-radius: 4px;
  }

  .status-select {
    padding: 0.125rem 0.375rem;
    font-size: 0.6875rem;
    font-weight: 500;
    border: none;
    border-radius: 4px;
    outline: none;
    cursor: pointer;
  }

  /* --- Audit list --- */
  .audit-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  .audit-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.375rem 0.5rem;
    font-size: 0.8125rem;
    border-radius: 4px;
  }

  .audit-row:hover {
    background: #F5F5F5;
  }

  .audit-action {
    font-weight: 500;
    color: #141414;
    font-family: SF Mono, ui-monospace, monospace;
    font-size: 0.75rem;
  }

  .audit-actor {
    color: #8C8C8C;
    flex: 1;
  }

  .audit-time {
    font-size: 0.6875rem;
    color: #BDBDBD;
  }

  .empty-projects {
    padding: 2rem;
    text-align: center;
    font-size: 0.875rem;
    color: #8C8C8C;
    background: #fff;
    border: 1px dashed #E0E0E0;
    border-radius: 10px;
  }
</style>
