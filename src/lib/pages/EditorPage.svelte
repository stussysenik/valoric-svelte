<script lang="ts">
  import { router } from '$lib/router.js'
  import Toolbar from '$lib/components/Toolbar.svelte'
  import Canvas from '$lib/components/Canvas.svelte'
  import PropertyPanel from '$lib/components/PropertyPanel.svelte'
  import PromptPanel from '$lib/components/PromptPanel.svelte'

  let project = $state({
    name: 'Untitled Project',
    status: 'draft',
    mode: 'canvas' as 'canvas' | 'code'
  })

  function saveProject() {
    // In production: dispatch to store
  }

  function toggleMode() {
    project.mode = project.mode === 'canvas' ? 'code' : 'canvas'
  }
</script>

<div class="flex flex-column h-100">
  <!-- Toolbar -->
  <Toolbar
    name={project.name}
    status={project.status}
    mode={project.mode}
    onSave={saveProject}
    onMode={toggleMode}
    onBack={() => router.navigate('dashboard')}
  />

  <!-- Main editor area -->
  <div class="flex flex-1 overflow-hidden">
    <!-- Left: Canvas -->
    <div class="flex-1 flex flex-column">
      <Canvas mode={project.mode} />
    </div>

    <!-- Right: Properties + Prompt (desktop only) -->
    <div class="dn db-l w-50 border-left border-paper-30 bg-white flex flex-column">
      <div class="flex-1 overflow-auto">
        <PropertyPanel />
      </div>
      <div class="border-top border-paper-30">
        <PromptPanel />
      </div>
    </div>
  </div>

  <!-- Mobile bottom sheet for properties -->
  <div class="dn db-l">
    <!-- Placeholder for mobile properties toggle -->
  </div>
</div>
