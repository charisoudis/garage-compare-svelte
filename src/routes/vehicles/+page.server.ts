import { listVehicles } from '$lib/server/vehicles';

export async function load() {
  return {
    vehicles: await listVehicles()
  };
}
