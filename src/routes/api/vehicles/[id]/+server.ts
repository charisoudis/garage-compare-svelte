import { error, json } from '@sveltejs/kit';
import { deleteVehicle, getVehicle, saveVehicle, validateVehicleInput } from '$lib/server/vehicles';

export async function GET({ params }) {
  const vehicle = await getVehicle(params.id);
  if (!vehicle) {
    throw error(404, 'Vehicle not found.');
  }

  return json({ vehicle });
}

export async function PUT({ params, request }) {
  const existing = await getVehicle(params.id);
  if (!existing) {
    throw error(404, 'Vehicle not found.');
  }

  const payload = (await request.json()) as unknown;
  const errors = validateVehicleInput(payload);
  if (errors.length > 0) {
    throw error(400, errors.join(' '));
  }

  const vehicle = await saveVehicle(payload, params.id);
  return json({ vehicle });
}

export async function DELETE({ params }) {
  const removed = await deleteVehicle(params.id);
  if (!removed) {
    throw error(404, 'Vehicle not found.');
  }

  return json({ ok: true });
}
