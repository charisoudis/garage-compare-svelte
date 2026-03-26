import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { createEmptyChecklist } from '$lib/checklist';
import { BRANDS, type Brand, type ChecklistState, type LeaseOffer, type VehicleRecord } from '$lib/types';

const DATA_DIR = path.resolve('data/vehicles');

function sanitizeSlug(input: string): string {
  return input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .replace(/-{2,}/g, '-');
}

function vehiclePath(id: string): string {
  return path.join(DATA_DIR, `${sanitizeSlug(id)}.json`);
}

export async function ensureVehicleStore(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
}

function isBrand(value: string): value is Brand {
  return BRANDS.includes(value as Brand);
}

function parseNullableNumber(value: unknown): number | null {
  if (value === '' || value == null) {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeChecklist(value: unknown): ChecklistState {
  const empty = createEmptyChecklist();

  if (!value || typeof value !== 'object') {
    return empty;
  }

  const input = value as Record<string, unknown>;

  for (const key of Object.keys(empty) as (keyof ChecklistState)[]) {
    empty[key] = Boolean(input[key]);
  }

  return empty;
}

function normalizeLease(value: unknown): LeaseOffer {
  const input = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};

  const legacyEffectiveInterestRatePct = parseNullableNumber(input.effectiveInterestRatePct);

  return {
    downpaymentChf: parseNullableNumber(input.downpaymentChf),
    monthly48Chf: parseNullableNumber(input.monthly48Chf),
    monthly60Chf: parseNullableNumber(input.monthly60Chf),
    rest48Chf: parseNullableNumber(input.rest48Chf),
    rest60Chf: parseNullableNumber(input.rest60Chf),
    effectiveInterestRate48Pct:
        parseNullableNumber(input.effectiveInterestRate48Pct) ?? legacyEffectiveInterestRatePct,
    effectiveInterestRate60Pct: parseNullableNumber(input.effectiveInterestRate60Pct)
  };
}

export function validateVehicleInput(input: unknown): string[] {
  const payload = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const errors: string[] = [];

  const brand = parseString(payload.brand);
  const model = parseString(payload.model);
  const modelYear = parseNullableNumber(payload.modelYear);
  const enginePowerKw = parseNullableNumber(payload.enginePowerKw);
  const buyPriceChf = parseNullableNumber(payload.buyPriceChf);
  const sellingPriceChf = parseNullableNumber(payload.sellingPriceChf);
  const mileageKm = parseNullableNumber(payload.mileageKm);
  const lease = normalizeLease(payload.leaseOffer);

  if (!isBrand(brand)) {
    errors.push('Brand must be one of BMW, Mercedes, Audi or Lexus.');
  }

  if (!model) {
    errors.push('Model is required.');
  }

  if (modelYear != null && (modelYear < 1980 || modelYear > 2035)) {
    errors.push('Model year must be between 1980 and 2035.');
  }

  if (enginePowerKw != null && enginePowerKw <= 0) {
    errors.push('Engine power must be a positive number.');
  }

  if (buyPriceChf != null && buyPriceChf < 0) {
    errors.push('New / catalog price cannot be negative.');
  }

  if (sellingPriceChf != null && sellingPriceChf < 0) {
    errors.push('Selling / listed price cannot be negative.');
  }

  if (mileageKm != null && mileageKm < 0) {
    errors.push('Mileage cannot be negative.');
  }

  for (const [label, value] of [
    ['Downpayment', lease.downpaymentChf],
    ['48-month monthly rate', lease.monthly48Chf],
    ['60-month monthly rate', lease.monthly60Chf],
    ['48-month rest payment', lease.rest48Chf],
    ['60-month rest payment', lease.rest60Chf],
    ['48-month effective interest rate', lease.effectiveInterestRate48Pct],
    ['60-month effective interest rate', lease.effectiveInterestRate60Pct]
  ] as const) {
    if (value != null && value < 0) {
      errors.push(`${label} cannot be negative.`);
    }
  }

  if ((lease.monthly48Chf == null) !== (lease.rest48Chf == null)) {
    errors.push('48-month lease must include both monthly rate and rest payment.');
  }

  if ((lease.monthly60Chf == null) !== (lease.rest60Chf == null)) {
    errors.push('60-month lease must include both monthly rate and rest payment.');
  }

  return errors;
}

export function normalizeVehicle(input: unknown): VehicleRecord {
  const payload = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};

  const brandInput = parseString(payload.brand);
  const brand = isBrand(brandInput) ? brandInput : BRANDS[0];
  const model = parseString(payload.model);
  const modelYear = parseNullableNumber(payload.modelYear);

  const generatedIdBase = [brand, model || 'vehicle', String(modelYear ?? '')].filter(Boolean).join('-');

  const id =
      parseString(payload.id) || `${sanitizeSlug(generatedIdBase)}-${randomUUID().slice(0, 8)}`;

  const buyPriceChf = parseNullableNumber(payload.buyPriceChf);
  const sellingPriceChf = parseNullableNumber(payload.sellingPriceChf) ?? buyPriceChf;

  return {
    id,
    brand,
    model,
    modelYear,
    enginePowerKw: parseNullableNumber(payload.enginePowerKw),
    buyPriceChf,
    sellingPriceChf,
    mileageKm: parseNullableNumber(payload.mileageKm),
    garageName: parseString(payload.garageName),
    location: parseString(payload.location),
    vin: parseString(payload.vin),
    inspectedAt: parseString(payload.inspectedAt),
    conditionSummary: parseString(payload.conditionSummary),
    inspectionNotes: parseString(payload.inspectionNotes),
    checklist: normalizeChecklist(payload.checklist),
    leaseOffer: normalizeLease(payload.leaseOffer),
    createdAt: parseString(payload.createdAt) || new Date().toISOString(),
    updatedAt: parseString(payload.updatedAt) || new Date().toISOString()
  };
}

export async function listVehicles(): Promise<VehicleRecord[]> {
  await ensureVehicleStore();

  const entries = await readdir(DATA_DIR, { withFileTypes: true });
  const vehicles: VehicleRecord[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) {
      continue;
    }

    const content = await readFile(path.join(DATA_DIR, entry.name), 'utf-8');
    const data = JSON.parse(content) as unknown;
    vehicles.push(normalizeVehicle(data));
  }

  return vehicles.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getVehicle(id: string): Promise<VehicleRecord | null> {
  await ensureVehicleStore();

  const fullPath = vehiclePath(id);

  try {
    await stat(fullPath);
  } catch {
    return null;
  }

  const content = await readFile(fullPath, 'utf-8');
  return normalizeVehicle(JSON.parse(content));
}

export async function saveVehicle(input: unknown, existingId?: string): Promise<VehicleRecord> {
  await ensureVehicleStore();

  const payload = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
  const existing = existingId ? await getVehicle(existingId) : null;

  const normalized = normalizeVehicle({
    ...payload,
    id: existing?.id ?? payload.id,
    createdAt: existing?.createdAt ?? payload.createdAt,
    updatedAt: new Date().toISOString()
  });

  await writeFile(vehiclePath(normalized.id), JSON.stringify(normalized, null, 2) + '\n', 'utf-8');

  return normalized;
}

export async function deleteVehicle(id: string): Promise<boolean> {
  await ensureVehicleStore();

  const fullPath = vehiclePath(id);

  try {
    await rm(fullPath);
    return true;
  } catch {
    return false;
  }
}