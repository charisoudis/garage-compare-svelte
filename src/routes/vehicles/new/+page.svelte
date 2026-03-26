<script lang="ts">
  import VehicleForm from '$lib/components/VehicleForm.svelte';
  import { createEmptyVehicle } from '$lib/factories';
</script>

<VehicleForm initialVehicle={createEmptyVehicle()} mode="create" />