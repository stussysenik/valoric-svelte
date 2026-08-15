<script lang="ts">
  import { selection } from '$stores/selection.js'
  import { document } from '$stores/document.js'
  import { history } from '$stores/history.js'
  import { viewMode } from '$stores/mode.js'
  import { setMesh, clearMesh } from '$stores/mesh.js'
  import { nurbsWaveSurface, nurbsSphereMesh, nurbsTorusMesh, nurbsCylinderMesh } from '$templates/nurbs-surface.js'

  let prompt = $state('')
  let generating = $state(false)
  let feedback = $state('')

  const SUGGESTIONS = [
    'A landing page for a piano app',
    'A todo list with add and clear',
    'A counter with increment and decrement',
    'A pricing page with three tiers',
    'A NURBS sphere',
    'A 3D wave surface',
    'A NURBS torus',
  ]

  async function generate() {
    if (!prompt.trim()) return
    generating = true
    feedback = 'Generating...'

    // Simulate AI generation (mock golem).
    await new Promise((r) => setTimeout(r, 800))

    const p = prompt.toLowerCase()
    if (p.includes('todo')) {
      clearMesh()
      import('$templates/todo.js').then((m) => {
        document.set(m.todoTemplate())
        history.clear()
        feedback = 'Generated a Todo app from your description.'
      })
    } else if (p.includes('counter')) {
      clearMesh()
      import('$templates/counter.js').then((m) => {
        document.set(m.counterTemplate())
        history.clear()
        feedback = 'Generated a Counter app from your description.'
      })
    } else if (p.includes('landing') || p.includes('piano')) {
      clearMesh()
      import('$templates/landing.js').then((m) => {
        document.set(m.landingTemplate())
        history.clear()
        feedback = 'Generated a Landing page from your description.'
      })
    } else if (p.includes('pricing')) {
      clearMesh()
      import('$templates/pricing.js').then((m) => {
        document.set(m.pricingTemplate())
        history.clear()
        feedback = 'Generated a Pricing page from your description.'
      })
    } else if (p.includes('nurbs') && p.includes('sphere')) {
      const mesh = nurbsSphereMesh(3, 24)
      setMesh(mesh, '#5C7CFF')
      feedback = 'Generated a NURBS sphere (exact representation, degree 2).'
    } else if (p.includes('nurbs') && p.includes('torus')) {
      const mesh = nurbsTorusMesh(3, 1, 24, 16)
      setMesh(mesh, '#14AE5C')
      feedback = 'Generated a NURBS torus.'
    } else if (p.includes('nurbs') && p.includes('cylinder')) {
      const mesh = nurbsCylinderMesh(2, 5, 24)
      setMesh(mesh, '#FFB800')
      feedback = 'Generated a NURBS cylinder.'
    } else if (p.includes('wave') || (p.includes('3d') && p.includes('surface'))) {
      const mesh = nurbsWaveSurface(10, 10, 8, 8, 2, 2)
      setMesh(mesh, '#5C7CFF')
      feedback = 'Generated a 3D wave surface.'
    } else if (p.includes('nurbs') || p.includes('surface') || p.includes('3d')) {
      const mesh = nurbsSphereMesh(3, 24)
      setMesh(mesh, '#5C7CFF')
      feedback = 'Generated a NURBS sphere. Try: torus, cylinder, wave.'
    } else {
      feedback = 'Could not generate from that prompt. Try: todo, counter, landing, pricing, nurbs sphere, 3d wave.'
    }

    generating = false
    prompt = ''
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      generate()
    }
  }
</script>

<div class="prompt-panel">
  <div class="prompt-header">
    <span class="prompt-title">Describe what you want to build</span>
    <span class="prompt-hint">Press Enter to generate</span>
  </div>

  <div class="prompt-input-row">
    <textarea
      bind:value={prompt}
      onkeydown={handleKeydown}
      placeholder="A landing page, a NURBS sphere, a 3D wave surface..."
      rows="2"
      disabled={generating}
    ></textarea>
    <button onclick={generate} disabled={generating || !prompt.trim()}>
      {generating ? '...' : '→'}
    </button>
  </div>

  {#if feedback}
    <div class="prompt-feedback">{feedback}</div>
  {/if}

  <div class="prompt-suggestions">
    {#each SUGGESTIONS as s}
      <button class="suggestion" onclick={() => prompt = s}>{s}</button>
    {/each}
  </div>
</div>

<style>
  .prompt-panel {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.75rem 1rem;
    background: #FFFFFF;
    border-bottom: 1px solid #E0E0E0;
  }

  .prompt-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .prompt-title {
    font-size: 0.875rem;
    font-weight: 500;
    color: #141414;
  }

  .prompt-hint {
    font-size: 0.75rem;
    color: #8C8C8C;
  }

  .prompt-input-row {
    display: flex;
    gap: 0.5rem;
    align-items: flex-end;
  }

  textarea {
    flex: 1;
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem;
    font-family: inherit;
    color: #141414;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 6px;
    outline: none;
    resize: none;
    transition: all 150ms ease;
  }

  textarea:focus {
    border-color: #5C7CFF;
    background: #FFFFFF;
    box-shadow: 0 0 0 2px rgba(92, 124, 255, 0.1);
  }

  textarea:disabled {
    opacity: 0.5;
  }

  .prompt-input-row button {
    padding: 0.5rem 0.75rem;
    font-size: 1rem;
    font-weight: 600;
    color: #FFFFFF;
    background: #5C7CFF;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .prompt-input-row button:hover:not(:disabled) {
    background: #4A6AE8;
  }

  .prompt-input-row button:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .prompt-feedback {
    font-size: 0.75rem;
    color: #14AE5C;
    padding: 0.25rem 0;
  }

  .prompt-suggestions {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .suggestion {
    padding: 0.25rem 0.5rem;
    font-size: 0.75rem;
    color: #575757;
    background: #F5F5F5;
    border: 1px solid #E0E0E0;
    border-radius: 4px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .suggestion:hover {
    background: #EDF5FF;
    border-color: #DCEBFF;
    color: #0D82F5;
  }
</style>
