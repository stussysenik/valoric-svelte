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

<div class="code-editor">
  <div class="code-header">
    <span>IR Source</span>
    <button onclick={format}>Format</button>
  </div>
  <textarea
    value={editing}
    oninput={handleInput}
    spellcheck="false"
  ></textarea>
</div>

<style>
  .code-editor {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    background: #1E1E1E;
    color: #D4D4D4;
  }

  .code-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 1rem;
    background: #2D2D2D;
    border-bottom: 1px solid #3C3C3C;
    font-size: 0.75rem;
    color: #9CDCFF;
  }

  .code-header button {
    padding: 0.125rem 0.5rem;
    font-size: 0.75rem;
    background: #3C3C3C;
    color: #D4D4D4;
    border: 1px solid #555;
    border-radius: 3px;
    cursor: pointer;
  }

  .code-header button:hover {
    background: #4C4C4C;
  }

  textarea {
    flex: 1;
    padding: 1rem;
    font-family: 'SF Mono', ui-monospace, monospace;
    font-size: 0.8rem;
    line-height: 1.5;
    background: transparent;
    color: #D4D4D4;
    border: none;
    outline: none;
    resize: none;
    white-space: pre;
    overflow: auto;
  }
</style>
