<script lang="ts">
  import { leaseTotalCost } from '$lib/checklist';
  import { formatChf, formatPercent } from '$lib/format';
  import type { VehicleRecord } from '$lib/types';

  export let data: { vehicles: VehicleRecord[] };
</script>

<section class="page-section">
  <div class="section-header">
    <div>
      <h2>Lease comparison</h2>
      <p>
        Compare purchase / new prices and both 48- and 60-month lease structures. Missing terms stay blank so unsupported durations are obvious.
      </p>
    </div>
    <span class="pill">All amounts in CHF</span>
  </div>

  {#if data.vehicles.length === 0}
    <p class="muted">No vehicles available yet.</p>
  {:else}
    <div class="data-table-wrap">
      <table class="lease-table">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Garage</th>
            <th>New / buy price</th>
            <th>Downpayment</th>
            <th>48m monthly</th>
            <th>48m rest</th>
            <th>48m total</th>
            <th>48m effective interest</th>
            <th>60m monthly</th>
            <th>60m rest</th>
            <th>60m total</th>
            <th>60m effective interest</th>
          </tr>
        </thead>
        <tbody>
          {#each data.vehicles as vehicle}
            <tr>
              <td>
                <a class="vehicle-link" href={`/vehicles/${vehicle.id}`}>
                  <strong>{vehicle.brand} {vehicle.model}</strong>
                  <span>{vehicle.modelYear ?? '—'} · {vehicle.enginePowerKw ?? '—'} kW</span>
                </a>
              </td>
              <td>{vehicle.garageName || vehicle.location || '—'}</td>
              <td>{formatChf(vehicle.buyPriceChf)}</td>
              <td>{formatChf(vehicle.leaseOffer.downpaymentChf)}</td>
              <td>{formatChf(vehicle.leaseOffer.monthly48Chf)}</td>
              <td>{formatChf(vehicle.leaseOffer.rest48Chf)}</td>
              <td>{formatChf(leaseTotalCost(vehicle.leaseOffer, 48))}</td>
              <td>{formatPercent(vehicle.leaseOffer.effectiveInterestRate48Pct)}</td>
              <td>{formatChf(vehicle.leaseOffer.monthly60Chf)}</td>
              <td>{formatChf(vehicle.leaseOffer.rest60Chf)}</td>
              <td>{formatChf(leaseTotalCost(vehicle.leaseOffer, 60))}</td>
              <td>{formatPercent(vehicle.leaseOffer.effectiveInterestRate60Pct)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  {/if}
</section>

<style>
  .lease-table {
    min-width: 1280px;
  }

  .vehicle-link {
    display: grid;
    gap: 0.25rem;
    text-decoration: none;
  }

  .vehicle-link span {
    color: #2563eb;
    font-weight: 600;
  }
</style>
