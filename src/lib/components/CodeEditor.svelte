<script lang="ts">
  let {
    source,
    onChange,
  } = $props<{
    source: string
    onChange?: (value: string) => void
  }>()

  // svelte-ignore state_referenced_locally
  let editing = $state(source ?? '')

  function handleInput(e: Event) {
    const value = (e.target as HTMLTextAreaElement).value
    editing = value
    onChange?.(value)
  }

  function format() {
    try {
      editing = JSON.stringify(JSON.parse(editing), null, 2)
    } catch {
      // ignore parse errors
    }
  }
</script>

<div class="code-editor flex flex-column w-100 h-100">
  <div class="code-header flex items-center justify-between ph3 pv2 f7">
    <span>IR Source</span>
    <button onclick={format} class="ph2 pv1 bn br1 pointer">Format</button>
  </div>
  <textarea
    value={editing}
    oninput={handleInput}
    spellcheck="false"
    class="flex-1 pa3 bn outline-0 resize-none f6 mono"
  ></textarea>
</div>

<style>
  .code-editor {
    background: #1E1E1E;
    color: #D4D4D4;
  }
  .code-header {
    background: #2D2D2D;
    border-bottom: 1px solid #3C3C3C;
    color: #9CDCFF;
  }
  .code-header button {
    background: #3C3C3C;
    color: #D4D4D4;
    border: 1px solid #555;
  }
  .code-header button:hover {
    background: #4C4C4C;
  }
  textarea {
    background: transparent;
    color: #D4D4D4;
    white-space: pre;
    overflow: auto;
  }
</style>
