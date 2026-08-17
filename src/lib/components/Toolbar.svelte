<script lang="ts">
  let {
    name,
    status,
    mode,
    onSave,
    onMode,
    onBack
  } = $props<{
    name: string
    status: string
    mode: 'canvas' | 'code'
    onSave: () => void
    onMode: () => void
    onBack: () => void
  }>()
</script>

<!-- Toolbar -->
<div class="bg-white bb b--paper-30 pa2 flex items-center justify-between">
  <div class="flex items-center">
    <button
      class="bg-transparent bn f5 pointer mr2 pa1 br2 hover-bg-paper-20"
      onclick={onBack}
      aria-label="Back to dashboard"
    >
      ←
    </button>
    <span class="f5 fw6 mr2">{name}</span>
    <span class="bg-paper-20 ink-50 pa1 br2 f7 fw6 ttc">{status}</span>
  </div>

  <div class="flex items-center gap2">
    <button
      class="bg-paper-20 pa2 br2 bn f6 pointer hover-bg-paper-30"
      onclick={onMode}
    >
      {mode === 'canvas' ? 'Code' : 'Canvas'}
    </button>
    <button
      class="bg-blue-60 white pa2 br2 bn f6 pointer hover-bg-blue-70"
      onclick={onSave}
    >
      Save
    </button>
  </div>
</div>
