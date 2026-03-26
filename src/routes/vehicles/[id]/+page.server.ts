import { error } from '@sveltejs/kit';
import { getVehicle } from '$lib/server/vehicles';

export async function load({ params }) {
  const vehicle = await getVehicle(params.id);
  if (!vehicle) {
    throw error(404, 'Vehicle not found.');
  }

  return { vehicle };
}
