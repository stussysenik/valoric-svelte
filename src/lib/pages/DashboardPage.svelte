<script lang="ts">
  import { router } from '$lib/router.js'

  interface Project {
    id: string
    name: string
    updated: string
    status: 'draft' | 'review' | 'approved'
  }

  const projects: Project[] = [
    { id: '1', name: 'Marketing site', updated: '2 hours ago', status: 'draft' },
    { id: '2', name: 'Pricing page', updated: '1 day ago', status: 'review' },
    { id: '3', name: 'Landing — Q3 launch', updated: '3 days ago', status: 'approved' },
  ]

  const statusLabel: Record<string, string> = {
    draft: 'Draft',
    review: 'In review',
    approved: 'Approved',
  }
</script>

<div class="dashboard">
  <header class="dash-header">
    <div>
      <h1>Projects</h1>
      <p class="dash-sub">Your team's documents. Local-first, offline-ready.</p>
    </div>
    <button class="btn-primary" onclick={() => router.navigate('editor')}>
      + New project
    </button>
  </header>

  <div class="project-grid">
    {#each projects as p}
      <button class="project-card" onclick={() => router.navigate('editor')}>
        <div class="project-thumb">
          <span class="thumb-icon">⬡</span>
        </div>
        <div class="project-meta">
          <span class="project-name">{p.name}</span>
          <span class="project-updated">{p.updated}</span>
        </div>
        <span class="project-status" class:draft={p.status === 'draft'} class:review={p.status === 'review'} class:approved={p.status === 'approved'}>
          {statusLabel[p.status]}
        </span>
      </button>
    {/each}

    <!-- New project placeholder -->
    <button class="project-card new" onclick={() => router.navigate('editor')}>
      <div class="project-thumb new-thumb">
        <span class="thumb-icon">+</span>
      </div>
      <span class="new-label">Create new project</span>
    </button>
  </div>
</div>

<style>
  .dashboard {
    padding: 2rem;
    max-width: 960px;
    margin: 0 auto;
  }

  .dash-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 2rem;
  }

  .dash-header h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.25rem;
  }

  .dash-sub {
    font-size: 0.875rem;
    color: #8C8C8C;
    margin: 0;
  }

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

  .project-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.25rem;
  }

  .project-card {
    display: flex;
    flex-direction: column;
    padding: 0;
    background: #fff;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
    cursor: pointer;
    transition: all 150ms ease;
    text-align: left;
    overflow: hidden;
  }

  .project-card:hover {
    border-color: #D0D0D0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .project-thumb {
    height: 140px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #F8F9FF 0%, #EDF5FF 100%);
  }

  .thumb-icon {
    font-size: 2rem;
    color: #5C7CFF;
    opacity: 0.5;
  }

  .project-meta {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    padding: 0.875rem 1rem 0.25rem;
  }

  .project-name {
    font-size: 0.9375rem;
    font-weight: 500;
    color: #141414;
  }

  .project-updated {
    font-size: 0.75rem;
    color: #8C8C8C;
  }

  .project-status {
    display: inline-block;
    margin: 0 1rem 1rem;
    padding: 0.125rem 0.5rem;
    font-size: 0.6875rem;
    font-weight: 500;
    border-radius: 4px;
    align-self: flex-start;
  }

  .project-status.draft {
    color: #575757;
    background: #F5F5F5;
  }

  .project-status.review {
    color: #B8860B;
    background: #FFF8E0;
  }

  .project-status.approved {
    color: #14AE5C;
    background: #E8F8EF;
  }

  .project-card.new {
    align-items: center;
    justify-content: center;
    min-height: 200px;
    border-style: dashed;
    border-color: #D0D0D0;
  }

  .new-thumb {
    background: transparent;
    height: auto;
  }

  .new-thumb .thumb-icon {
    font-size: 1.5rem;
    color: #8C8C8C;
  }

  .new-label {
    font-size: 0.875rem;
    color: #8C8C8C;
    padding-bottom: 1.5rem;
  }
</style>
