<script lang="ts">
  let nodeName = $state('Landing Page')
  let nodeType = $state('screen')
  let status = $state('draft')

  const statuses = ['draft', 'in-review', 'approved', 'published'] as const
  const types = ['screen', 'stack', 'text', 'button', 'image', 'input'] as const
</script>

<!-- Property panel -->
<div class="pa3">
  <h3 class="f6 fw6 mb3">Properties</h3>

  <div class="mb3">
    <label for="prop-name" class="f7 ink-50 db mb1">Name</label>
    <input
      id="prop-name"
      bind:value={nodeName}
      class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 f6 outline-0"
    />
  </div>

  <div class="mb3">
    <label for="prop-type" class="f7 ink-50 db mb1">Type</label>
    <select
      id="prop-type"
      bind:value={nodeType}
      class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 f6 outline-0"
    >
      {#each types as t}
        <option value={t}>{t}</option>
      {/each}
    </select>
  </div>

  <div class="mb3">
    <span class="f7 ink-50 db mb1">Status</span>
    <div class="flex flex-wrap gap2">
      {#each statuses as s}
        <button
          class="pa1 br2 bn f7 pointer"
          class:bg-blue-10={status === s}
          class:blue-60={status === s}
          class:bg-paper-20={status !== s}
          class:ink-50={status !== s}
          onclick={() => status = s}
        >
          {s}
        </button>
      {/each}
    </div>
  </div>

  <div class="mb3">
    <h4 class="f7 ink-50 mb1">Layout</h4>
    <div class="flex flex-wrap">
      <div class="w-50 pr1">
        <label for="prop-x" class="f7 ink-50 db mb1">X</label>
        <input
          id="prop-x"
          type="number"
          value="100"
          class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 f6 outline-0"
        />
      </div>
      <div class="w-50 pl1">
        <label for="prop-y" class="f7 ink-50 db mb1">Y</label>
        <input
          id="prop-y"
          type="number"
          value="80"
          class="w-100 pa2 br2 ba b--paper-40 bg-paper-20 f6 outline-0"
        />
      </div>
    </div>
  </div>

  <div class="mt3 pt3 bt b--paper-30">
    <button class="w-100 bg-blue-60 white pa2 br2 bn f6 pointer hover-bg-blue-70">
      Apply changes
    </button>
  </div>
</div>
