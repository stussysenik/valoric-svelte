<div class="settings">
  <h1>Settings</h1>
  <p class="settings-sub">Account, team, and billing.</p>

  <div class="settings-grid">
    <section class="settings-card">
      <h3>Account</h3>
      <div class="field">
        <label for="email">Email</label>
        <input id="email" type="email" value="you@team.dev" readonly />
      </div>
      <div class="field">
        <label for="display">Display name</label>
        <input id="display" type="text" value="You" />
      </div>
      <button class="btn-save">Save</button>
    </section>

    <section class="settings-card">
      <h3>Plan</h3>
      <div class="plan-current">
        <span class="plan-name">Free</span>
        <span class="plan-desc">1 project, single user</span>
      </div>
      <button class="btn-upgrade">Upgrade to Pro</button>
    </section>

    <section class="settings-card">
      <h3>Team</h3>
      <p class="settings-hint">Seat-based billing. Invite your team to collaborate.</p>
      <button class="btn-secondary">Invite member</button>
    </section>

    <section class="settings-card">
      <h3>Local-first</h3>
      <p class="settings-hint">Documents are stored on disk. Export or clear local data.</p>
      <div class="btn-row">
        <button class="btn-secondary">Export all</button>
        <button class="btn-danger">Clear local</button>
      </div>
    </section>
  </div>
</div>

<style>
  .settings {
    padding: 2rem;
    max-width: 720px;
    margin: 0 auto;
  }

  h1 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 0.25rem;
  }

  .settings-sub {
    font-size: 0.875rem;
    color: #8C8C8C;
    margin: 0 0 2rem;
  }

  .settings-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.25rem;
  }

  .settings-card {
    padding: 1.25rem;
    background: #fff;
    border: 1px solid #EBEBEB;
    border-radius: 10px;
  }

  .settings-card h3 {
    font-size: 0.9375rem;
    font-weight: 600;
    color: #141414;
    margin: 0 0 1rem;
  }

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

  .btn-save {
    padding: 0.375rem 1rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #fff;
    background: #5C7CFF;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }

  .plan-current {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
    margin-bottom: 1rem;
  }

  .plan-name {
    font-size: 1rem;
    font-weight: 600;
    color: #141414;
  }

  .plan-desc {
    font-size: 0.8125rem;
    color: #8C8C8C;
  }

  .btn-upgrade {
    width: 100%;
    padding: 0.5rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: #5C7CFF;
    background: #EDF5FF;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }

  .settings-hint {
    font-size: 0.8125rem;
    color: #8C8C8C;
    margin: 0 0 1rem;
  }

  .btn-secondary {
    padding: 0.375rem 1rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #575757;
    background: #F5F5F5;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }

  .btn-row {
    display: flex;
    gap: 0.5rem;
  }

  .btn-danger {
    padding: 0.375rem 1rem;
    font-size: 0.8125rem;
    font-weight: 500;
    color: #D32F2F;
    background: #FFF0F0;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  }
</style>
