<script lang="ts">
  import StatCard from '$lib/components/StatCard.svelte';
  import { checklistProgress, leaseTotalCost } from '$lib/checklist';
  import { formatChf, formatDate, formatNumber } from '$lib/format';
  import type { VehicleRecord } from '$lib/types';

  export let data: { vehicles: VehicleRecord[] };

  $: vehicles = data.vehicles;
  $: averageChecklist = vehicles.length
    ? Math.round(vehicles.reduce((sum, vehicle) => sum + checklistProgress(vehicle.checklist), 0) / vehicles.length)
    : 0;
  $: best48Total = vehicles
    .map((vehicle) => leaseTotalCost(vehicle.leaseOffer, 48))
    .filter((value): value is number => value != null)
    .sort((a, b) => a - b)[0] ?? null;
</script>

<section class="page-section">
  <div class="section-header">
    <div>
      <h2>Vehicle overview</h2>
      <p>
        Each row is one vehicle. Open the row to edit the full page, tick the physical checklist, and capture the lease offer.
      </p>
    </div>
    <a class="add-link" href="/vehicles/new">+ Add vehicle</a>
  </div>

  <div class="stats-grid">
    <StatCard label="Vehicles tracked" value={String(vehicles.length)} hint="JSON files in data/vehicles" />
    <StatCard label="Average checklist score" value={`${averageChecklist}%`} hint="Across all saved vehicles" />
    <StatCard label="Lowest 48m total" value={formatChf(best48Total)} hint="Among vehicles with complete 48m terms" />
  </div>
</section>

<section class="page-section">
  <div class="section-header">
    <div>
      <h3>Garage shortlist</h3>
      <p>Use this as your starting table before diving into the vehicle detail pages.</p>
    </div>
    <span class="pill">All amounts in CHF</span>
  </div>

  {#if vehicles.length === 0}
    <div class="empty-state">
      <h4>No vehicles yet</h4>
      <p>Create your first vehicle entry before visiting the next garage.</p>
      <a class="add-link" href="/vehicles/new">Create first vehicle</a>
    </div>
  {:else}
    <div class="data-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Garage</th>
            <th>Year</th>
            <th>Power</th>
            <th>Mileage</th>
            <th>Price</th>
            <th>Checklist</th>
            <th>48m total</th>
            <th>60m total</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {#each vehicles as vehicle}
            <tr>
              <td>
                <a class="vehicle-link" href={`/vehicles/${vehicle.id}`}>
                  <strong>{vehicle.brand} {vehicle.model}</strong>
                  <span>{vehicle.location || 'Open vehicle page'}</span>
                </a>
              </td>
              <td>
                <div>{vehicle.garageName || '—'}</div>
                <div class="muted">{vehicle.conditionSummary || 'No summary yet'}</div>
              </td>
              <td>{vehicle.modelYear ?? '—'}</td>
              <td>{vehicle.enginePowerKw != null ? `${formatNumber(vehicle.enginePowerKw)} kW` : '—'}</td>
              <td>{vehicle.mileageKm != null ? `${formatNumber(vehicle.mileageKm)} km` : '—'}</td>
              <td>{formatChf(vehicle.buyPriceChf)}</td>
              <td>{checklistProgress(vehicle.checklist)}%</td>
              <td>{formatChf(leaseTotalCost(vehicle.leaseOffer, 48))}</td>
              <td>{formatChf(leaseTotalCost(vehicle.leaseOffer, 60))}</td>
              <td>{formatDate(vehicle.updatedAt)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>

<style>
  .add-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.8rem 1rem;
    border-radius: 14px;
    text-decoration: none;
    font-weight: 700;
    color: white;
    background: linear-gradient(135deg, #2563eb, #1d4ed8);
  }

  .vehicle-link {
    display: grid;
    gap: 0.25rem;
    text-decoration: none;
  }

  .vehicle-link strong {
    color: #0f172a;
  }

  .vehicle-link span {
    color: #2563eb;
    font-weight: 600;
  }

  .empty-state {
    display: grid;
    gap: 0.8rem;
    place-items: start;
    padding: 1.5rem;
    border-radius: 20px;
    border: 1px dashed rgba(148, 163, 184, 0.6);
    background: rgba(248, 250, 252, 0.8);
  }

  .empty-state h4,
  .empty-state p {
    margin: 0;
  }
</style>
