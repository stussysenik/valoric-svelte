<script lang="ts">
  import { router } from '$lib/router.js'

  const features = [
    {
      title: 'Visual node graph',
      desc: 'Build pages by connecting nodes. Stacks, grids, text, images, inputs — composed in a live canvas.',
      icon: '⬡',
    },
    {
      title: 'AI generation',
      desc: 'Describe what you want. Our IR engine generates structured, typed UI from a text prompt — live.',
      icon: '✦',
    },
    {
      title: 'Real-time multiplayer',
      desc: 'Your team edits the same document simultaneously. CRDTs converge without a server round-trip.',
      icon: '◈',
    },
    {
      title: 'Multi-target emit',
      desc: 'One graph, many outputs. Svelte components, plain HTML/CSS, SVG — export to any target.',
      icon: '⬢',
    },
    {
      title: 'Local-first',
      desc: 'The document lives on disk. Offline is the default path. Server is a cache, never the source of truth.',
      icon: '◉',
    },
    {
      title: 'B2B ready',
      desc: 'Seats, billing, approval workflows, managed-hosting. Charge from day one, niche down, ship.',
      icon: '⬡',
    },
  ]
</script>

<div class="landing">
  <!-- Hero -->
  <section class="hero">
    <div class="hero-inner">
      <span class="badge">Local-first, real-time, multiplayer</span>
      <h1 class="hero-title">
        Generate, approve, and host<br />product pages — as a team
      </h1>
      <p class="hero-sub">
        Valoric is the collaborative engine for small product teams who generate
        Svelte/HTML marketing pages from a node graph and need them approved and
        hosted under their own domain.
      </p>
      <div class="hero-cta">
        <button class="btn-primary" onclick={() => router.navigate('dashboard')}>
          Start building
        </button>
        <button class="btn-ghost" onclick={() => router.navigate('pricing')}>
          See pricing
        </button>
      </div>
    </div>
  </section>

  <!-- Features -->
  <section class="features">
    <div class="section-inner">
      <h2 class="section-title">Everything you need</h2>
      <div class="feature-grid">
        {#each features as f}
          <div class="feature-card">
            <span class="feature-icon">{f.icon}</span>
            <h3 class="feature-title">{f.title}</h3>
            <p class="feature-desc">{f.desc}</p>
          </div>
        {/each}
      </div>
    </div>
  </section>

  <!-- CTA -->
  <section class="cta">
    <div class="cta-inner">
      <h2>Ready to ship?</h2>
      <p>Free to try. Pro is live on day one. No "we'll monetize later."</p>
      <button class="btn-primary" onclick={() => router.navigate('pricing')}>
        View plans
      </button>
    </div>
  </section>

  <!-- Footer -->
  <footer class="footer">
    <span>Valoric</span>
    <span class="footer-dim">Local-first B2B design/codegen</span>
  </footer>
</div>

<style>
  .landing {
    min-height: 100vh;
  }

  .hero {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6rem 2rem 4rem;
    background: linear-gradient(180deg, #fff 0%, #F5F5F5 100%);
  }

  .hero-inner {
    max-width: 640px;
    text-align: center;
  }

  .badge {
    display: inline-block;
    padding: 0.25rem 0.75rem;
    font-size: 0.75rem;
    font-weight: 500;
    color: #5C7CFF;
    background: #EDF5FF;
    border-radius: 999px;
    margin-bottom: 1.5rem;
  }

  .hero-title {
    font-size: 2.5rem;
    font-weight: 700;
    line-height: 1.15;
    color: #141414;
    margin: 0 0 1rem;
  }

  .hero-sub {
    font-size: 1.125rem;
    line-height: 1.6;
    color: #575757;
    margin: 0 0 2rem;
  }

  .hero-cta {
    display: flex;
    gap: 0.75rem;
    justify-content: center;
  }

  .btn-primary {
    padding: 0.625rem 1.5rem;
    font-size: 0.9375rem;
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

  .btn-ghost {
    padding: 0.625rem 1.5rem;
    font-size: 0.9375rem;
    font-weight: 500;
    color: #575757;
    background: transparent;
    border: 1px solid #E0E0E0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 150ms ease;
  }

  .btn-ghost:hover {
    background: #fff;
    border-color: #CFCFCF;
  }

  .features {
    padding: 4rem 2rem;
  }

  .section-inner {
    max-width: 960px;
    margin: 0 auto;
  }

  .section-title {
    font-size: 1.5rem;
    font-weight: 600;
    text-align: center;
    color: #141414;
    margin: 0 0 2.5rem;
  }

  .feature-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1.5rem;
  }

  .feature-card {
    padding: 1.5rem;
    background: #fff;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
  }

  .feature-icon {
    display: block;
    font-size: 1.5rem;
    margin-bottom: 0.75rem;
  }

  .feature-title {
    font-size: 1rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.375rem;
  }

  .feature-desc {
    font-size: 0.875rem;
    line-height: 1.55;
    color: #575757;
    margin: 0;
  }

  .cta {
    padding: 4rem 2rem;
    text-align: center;
  }

  .cta-inner {
    max-width: 480px;
    margin: 0 auto;
  }

  .cta h2 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.5rem;
  }

  .cta p {
    font-size: 1rem;
    color: #575757;
    margin: 0 0 1.5rem;
  }

  .footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.5rem 2rem;
    border-top: 1px solid #EBEBEB;
    font-size: 0.875rem;
    color: #141414;
  }

  .footer-dim {
    color: #8C8C8C;
  }
</style>
