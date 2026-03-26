import { error, json } from '@sveltejs/kit';
import { listVehicles, saveVehicle, validateVehicleInput } from '$lib/server/vehicles';

export async function GET() {
  const vehicles = await listVehicles();
  return json({ vehicles });
}

export async function POST({ request }) {
  const payload = (await request.json()) as unknown;
  const errors = validateVehicleInput(payload);

  if (errors.length > 0) {
    throw error(400, errors.join(' '));
  }

  const vehicle = await saveVehicle(payload);
  return json({ vehicle }, { status: 201 });
}
