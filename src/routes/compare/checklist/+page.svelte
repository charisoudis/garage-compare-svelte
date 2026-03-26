<script lang="ts">
  import { CHECKLIST_ITEMS, type VehicleRecord } from '$lib/types';
  import { checklistProgress } from '$lib/checklist';
  import { formatChf } from '$lib/format';

  export let data: { vehicles: VehicleRecord[] };
</script>

<section class="page-section">
  <div class="section-header">
    <div>
      <h2>Checklist comparison</h2>
      <p>
        Compare every inspection item side by side. This is the fastest way to spot which car survived the most rigorous on-site review.
      </p>
    </div>
    <span class="pill">✓ = checked during the meeting</span>
  </div>

  {#if data.vehicles.length === 0}
    <p class="muted">No vehicles available yet.</p>
  {:else}
    <div class="data-table-wrap">
      <table class="compare-table">
        <thead>
          <tr>
            <th class="sticky">Vehicle</th>
            <th>Price</th>
            <th>Score</th>
            {#each CHECKLIST_ITEMS as item}
              <th title={item.hint}>{item.shortLabel}</th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each data.vehicles as vehicle}
            <tr>
              <td class="sticky vehicle-cell">
                <a href={`/vehicles/${vehicle.id}`}>
                  <strong>{vehicle.brand} {vehicle.model}</strong>
                  <span>{vehicle.garageName || vehicle.location || 'Open vehicle page'}</span>
                </a>
              </td>
              <td>{formatChf(vehicle.buyPriceChf)}</td>
              <td>{checklistProgress(vehicle.checklist)}%</td>
              {#each CHECKLIST_ITEMS as item}
                <td class:checked={vehicle.checklist[item.key]}>{vehicle.checklist[item.key] ? '✓' : '—'}</td>
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>

<section class="page-section">
  <div class="section-header">
    <div>
      <h3>Column legend</h3>
      <p>The table uses short labels so you can compare many vehicles without losing speed.</p>
    </div>
  </div>

  <div class="legend-grid">
    {#each CHECKLIST_ITEMS as item}
      <div class="legend-item">
        <strong>{item.shortLabel}</strong>
        <span>{item.title}</span>
        <small>{item.category}</small>
      </div>
    {/each}
  </div>
</section>

<style>
  .compare-table {
    min-width: 1500px;
  }

  .sticky {
    position: sticky;
    left: 0;
    z-index: 2;
    background: inherit;
  }

  th.sticky {
    background: #f8fafc;
  }

  .vehicle-cell {
    min-width: 240px;
    background: white;
  }

  .vehicle-cell a {
    text-decoration: none;
    display: grid;
    gap: 0.25rem;
  }

  .vehicle-cell span {
    color: #2563eb;
    font-weight: 600;
  }

  td.checked {
    font-weight: 800;
    color: #166534;
  }

  .legend-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 0.85rem;
  }

  .legend-item {
    display: grid;
    gap: 0.15rem;
    padding: 0.9rem 1rem;
    border-radius: 18px;
    border: 1px solid rgba(148, 163, 184, 0.25);
    background: rgba(248, 250, 252, 0.85);
  }

  .legend-item strong {
    color: #2563eb;
  }

  .legend-item span {
    color: #0f172a;
    font-weight: 600;
  }

  .legend-item small {
    color: #64748b;
  }
</style>
