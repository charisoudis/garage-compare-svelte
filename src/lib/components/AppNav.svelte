<script lang="ts">
  import { page } from '$app/state';

  const links = [
    { href: '/vehicles', label: 'Vehicles' },
    { href: '/compare/checklist', label: 'Checklist compare' },
    { href: '/compare/lease', label: 'Lease compare' }
  ];

  const isActive = (href: string): boolean => page.url.pathname === href || page.url.pathname.startsWith(`${href}/`);
</script>

<nav class="nav-shell">
  <div>
    <p class="eyebrow">Swiss garage tracker</p>
    <h1>Car inspection notebook</h1>
    <p class="subtle">Capture each meeting, compare inspection quality, and evaluate lease offers in CHF.</p>
  </div>

  <div class="links">
    {#each links as link}
      <a class:active={isActive(link.href)} href={link.href}>{link.label}</a>
    {/each}
    <a class="action" href="/vehicles/new">+ Add vehicle</a>
  </div>
</nav>

<style>
  .nav-shell {
    display: grid;
    gap: 1rem;
    padding: 1.4rem;
    border: 1px solid rgba(15, 23, 42, 0.08);
    border-radius: 24px;
    background:
      linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.88)),
      rgba(255, 255, 255, 0.8);
    box-shadow: 0 20px 50px rgba(15, 23, 42, 0.08);
  }

  .eyebrow {
    margin: 0 0 0.25rem;
    font-size: 0.78rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #2563eb;
    font-weight: 700;
  }

  h1 {
    margin: 0;
    font-size: clamp(1.8rem, 2.5vw, 2.4rem);
    line-height: 1.05;
  }

  .subtle {
    margin: 0.55rem 0 0;
    max-width: 62ch;
    color: #475569;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
  }

  .links a {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.35rem;
    padding: 0.75rem 1rem;
    border-radius: 999px;
    background: rgba(241, 245, 249, 0.85);
    color: #0f172a;
    text-decoration: none;
    font-weight: 600;
    transition: transform 0.15s ease, background 0.15s ease, color 0.15s ease;
  }

  .links a:hover {
    transform: translateY(-1px);
    background: rgba(226, 232, 240, 0.9);
  }

  .links a.active {
    background: #0f172a;
    color: white;
  }

  .links a.action {
    margin-left: auto;
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
    color: white;
  }

  @media (max-width: 720px) {
    .links a.action {
      margin-left: 0;
    }
  }
</style>
