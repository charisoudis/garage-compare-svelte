import { createEmptyChecklist } from '$lib/checklist';
import type { VehicleRecord } from '$lib/types';

export function createEmptyVehicle(): VehicleRecord {
  const now = new Date().toISOString();

  return {
    id: '',
    brand: 'BMW',
    model: '',
    modelYear: null,
    enginePowerKw: null,
    buyPriceChf: null,
    sellingPriceChf: null,
    mileageKm: null,
    garageName: '',
    location: '',
    vin: '',
    inspectedAt: new Date().toISOString().slice(0, 10),
    conditionSummary: '',
    inspectionNotes: '',
    checklist: createEmptyChecklist(),
    leaseOffer: {
      downpaymentChf: null,
      monthly48Chf: null,
      monthly60Chf: null,
      rest48Chf: null,
      rest60Chf: null,
      effectiveInterestRate48Pct: null,
      effectiveInterestRate60Pct: null
    },
    createdAt: now,
    updatedAt: now
  };
}