<script lang="ts">
  import { homeScreen, setHomeScreen, getNextRoute, getPrevRoute, type EditorViewMode } from '$stores/view-system.js'
  import { router, currentRoute } from '$lib/router.js'

  let {
    name = 'Untitled Document',
    status = 'draft',
    mode = 'visual',
    onSave,
    onMode,
    onBack,
  } = $props<{
    name?: string
    status?: string
    mode?: EditorViewMode
    onSave: () => void
    onMode: (mode: EditorViewMode) => void
    onBack: () => void
  }>()

  let home = $derived($homeScreen)
  let active = $derived($currentRoute)

  const modes: { id: EditorViewMode; label: string }[] = [
    { id: 'visual', label: 'Visual' },
    { id: 'graph', label: 'Node Graph' },
    { id: 'svelte', label: 'Svelte' },
    { id: 'html', label: 'HTML' },
    { id: 'ir', label: 'IR' },
  ]

  function setHome() {
    setHomeScreen('editor')
  }

  function stepNext() {
    const next = getNextRoute(active)
    router.navigate(next)
  }

  function stepPrev() {
    const prev = getPrevRoute(active)
    router.navigate(prev)
  }
</script>

<div class="bg-white bb b--paper-30 pa2 ph3-l flex flex-wrap items-center justify-between gap2 select-none">
  <!-- Left: Navigation & Document Status -->
  <div class="flex items-center gap2 flex-wrap">
    <button
      class="bg-transparent bn f5 pointer pa1 br2 hover-bg-paper-20 transition-all"
      onclick={onBack}
      aria-label="Back to dashboard"
      title="Back to Dashboard"
    >
      ←
    </button>
    <span class="f5 fw6 nowrap">{name}</span>
    <span class="bg-paper-20 ink-50 ph2 pv1 br2 f7 fw6 ttc">{status}</span>

    <!-- Home screen toggle -->
    <button
      class="pa1 ph2 br2 bn f7 pointer ml1 transition-all"
      class:bg-blue-10={home === 'editor'}
      class:blue-60={home === 'editor'}
      class:bg-paper-20={home !== 'editor'}
      class:ink-60={home !== 'editor'}
      onclick={setHome}
      title="Make Editor the default opening home screen"
    >
      {home === 'editor' ? '★ Default Home' : '☆ Set as Home'}
    </button>
  </div>

  <!-- Center: Editor Mode Switcher -->
  <div class="flex items-center bg-paper-20 pa1 br2 gap1">
    {#each modes as m}
      <button
        class="pa1 ph2 br1 bn f7 pointer transition-all"
        class:bg-white={mode === m.id}
        class:fw6={mode === m.id}
        class:shadow-sm={mode === m.id}
        class:ink-100={mode === m.id}
        class:bg-transparent={mode !== m.id}
        class:ink-60={mode !== m.id}
        onclick={() => onMode(m.id)}
      >
        {m.label}
      </button>
    {/each}
  </div>

  <!-- Right: View Stepper & Actions -->
  <div class="flex items-center gap2">
    <div class="flex items-center bg-paper-20 br2 pa1 gap1">
      <button
        class="bg-transparent bn f7 pa1 ph2 pointer ink-70 hover-bg-white br1 transition-all"
        onclick={stepPrev}
        title="Go to previous view in pipeline"
      >
        ◀ Prev
      </button>
      <span class="f7 ink-40">|</span>
      <button
        class="bg-transparent bn f7 pa1 ph2 pointer ink-70 hover-bg-white br1 transition-all"
        onclick={stepNext}
        title="Go to next view in pipeline"
      >
        Next ▶
      </button>
    </div>

    <button
      class="bg-blue-60 white pa2 ph3 br2 bn f6 pointer hover-bg-blue-70 transition-all"
      onclick={onSave}
    >
      Save
    </button>
  </div>
</div>
