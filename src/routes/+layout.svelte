<script lang="ts">
  import AppNav from '$lib/components/AppNav.svelte';

  export let children;
</script>

<svelte:head>
  <title>Car inspection notebook</title>
  <meta
    name="description"
    content="SvelteKit app for checking cars at Swiss garages, tracking inspection checklists and comparing lease offers."
  />
</svelte:head>

<div class="app-shell">
  <AppNav />
  <main>{@render children()}</main>
</div>

<style>
  :global(html) {
    color-scheme: light;
    background: #eff4fb;
    font-family:
      Inter,
      ui-sans-serif,
      system-ui,
      -apple-system,
      BlinkMacSystemFont,
      'Segoe UI',
      sans-serif;
  }

  :global(body) {
    margin: 0;
    color: #0f172a;
    background:
      radial-gradient(circle at top left, rgba(37, 99, 235, 0.12), transparent 28%),
      radial-gradient(circle at top right, rgba(14, 165, 233, 0.12), transparent 24%),
      linear-gradient(180deg, #f8fbff, #edf3fb 60%, #eef3f8);
  }

  :global(*) {
    box-sizing: border-box;
  }

  :global(a) {
    color: inherit;
  }

  :global(button),
  :global(input),
  :global(select),
  :global(textarea) {
    font: inherit;
  }

  :global(.page-section) {
    display: grid;
    gap: 1.1rem;
    padding: 1.25rem;
    border-radius: 24px;
    background: rgba(255, 255, 255, 0.84);
    border: 1px solid rgba(148, 163, 184, 0.18);
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.06);
  }

  :global(.section-header) {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }

  :global(.section-header h2),
  :global(.section-header h3) {
    margin: 0;
  }

  :global(.section-header p) {
    margin: 0.35rem 0 0;
    color: #475569;
    max-width: 72ch;
  }

  :global(.stats-grid) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 0.9rem;
  }

  :global(.data-table-wrap) {
    overflow: auto;
    border-radius: 20px;
    border: 1px solid rgba(148, 163, 184, 0.2);
    background: white;
  }

  :global(table) {
    width: 100%;
    border-collapse: collapse;
    min-width: 840px;
  }

  :global(th),
  :global(td) {
    padding: 0.9rem 0.95rem;
    border-bottom: 1px solid rgba(226, 232, 240, 0.95);
    vertical-align: top;
    text-align: left;
  }

  :global(th) {
    background: #f8fafc;
    color: #334155;
    font-size: 0.84rem;
    font-weight: 700;
    position: sticky;
    top: 0;
    z-index: 1;
  }

  :global(tbody tr:hover) {
    background: rgba(248, 250, 252, 0.9);
  }

  :global(.pill) {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.65rem;
    border-radius: 999px;
    background: rgba(226, 232, 240, 0.7);
    color: #334155;
    font-weight: 600;
    font-size: 0.78rem;
  }

  :global(.muted) {
    color: #64748b;
  }

  .app-shell {
    width: min(1380px, calc(100% - 2rem));
    margin: 0 auto;
    padding: 1rem 0 2rem;
    display: grid;
    gap: 1rem;
  }

  main {
    display: grid;
    gap: 1rem;
  }
</style>
