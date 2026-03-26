<script lang="ts">
  import VehicleForm from '$lib/components/VehicleForm.svelte';
  import type { VehicleRecord } from '$lib/types';

  export let data: { vehicle: VehicleRecord };
</script>

<VehicleForm initialVehicle={data.vehicle} mode="edit" />
