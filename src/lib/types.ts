export const BRANDS = ['BMW', 'Mercedes', 'Audi', 'Lexus'] as const;

export type Brand = (typeof BRANDS)[number];

export interface ChecklistDefinition {
  key: string;
  category: string;
  title: string;
  shortLabel: string;
  hint: string;
}

export const CHECKLIST_ITEMS = [
  {
    key: 'registration_docs',
    category: 'Documentation',
    title: 'Registration and ownership documents present',
    shortLabel: 'Docs',
    hint: 'Check the registration papers, seller identity and whether the vehicle can legally be sold.'
  },
  {
    key: 'service_history',
    category: 'Documentation',
    title: 'Service history and invoices available',
    shortLabel: 'History',
    hint: 'Look for regular maintenance, major repairs and recent inspection work.'
  },
  {
    key: 'vin_match',
    category: 'Documentation',
    title: 'VIN matches documents and vehicle',
    shortLabel: 'VIN',
    hint: 'VIN on the chassis/windscreen should match the paperwork exactly.'
  },
  {
    key: 'accident_disclosure',
    category: 'Documentation',
    title: 'Accident history and prior damage discussed',
    shortLabel: 'Damage',
    hint: 'Ask directly about crashes, repainting, panel replacement and insurance claims.'
  },
  {
    key: 'body_panels',
    category: 'Exterior',
    title: 'Body panels and paint look consistent',
    shortLabel: 'Panels',
    hint: 'Inspect panel gaps, paint shade mismatch, overspray, dents and scratches.'
  },
  {
    key: 'rust_undercarriage',
    category: 'Exterior',
    title: 'No major rust, corrosion or underbody concerns',
    shortLabel: 'Rust',
    hint: 'Check wheel arches, door bottoms, sills and visible underbody points.'
  },
  {
    key: 'glass_lights',
    category: 'Exterior',
    title: 'Glass, lights and mirrors are intact',
    shortLabel: 'Glass',
    hint: 'Look for cracked windshields, moisture in headlights and damaged mirrors.'
  },
  {
    key: 'tyres_even_wear',
    category: 'Running gear',
    title: 'Tyres show even wear and usable tread',
    shortLabel: 'Tyres',
    hint: 'Uneven wear can indicate alignment, suspension or accident issues.'
  },
  {
    key: 'brakes_visual',
    category: 'Running gear',
    title: 'Brake discs and pads look acceptable',
    shortLabel: 'Brakes',
    hint: 'Check visible rotor condition, lip wear and ask about remaining pad life.'
  },
  {
    key: 'interior_condition',
    category: 'Interior',
    title: 'Interior wear matches the claimed condition',
    shortLabel: 'Interior',
    hint: 'Inspect seats, steering wheel, buttons, carpets and unusual smells.'
  },
  {
    key: 'electronics',
    category: 'Interior',
    title: 'Electronics and infotainment work',
    shortLabel: 'Electrics',
    hint: 'Test windows, screens, cameras, sensors, seat controls and charging ports.'
  },
  {
    key: 'aircon_heating',
    category: 'Interior',
    title: 'Air conditioning and heating function correctly',
    shortLabel: 'HVAC',
    hint: 'Verify cold AC, hot air and blower operation on multiple settings.'
  },
  {
    key: 'cold_start_idle',
    category: 'Mechanical',
    title: 'Cold start, idle and engine sound are healthy',
    shortLabel: 'Start',
    hint: 'Listen for rattles, rough idle, smoke or delayed starting.'
  },
  {
    key: 'warning_lights',
    category: 'Mechanical',
    title: 'No warning lights remain on after startup',
    shortLabel: 'Lights',
    hint: 'Engine, ABS, airbag or drivetrain warnings should not stay illuminated.'
  },
  {
    key: 'fluids_leaks',
    category: 'Mechanical',
    title: 'No obvious fluid leaks or major fluid issues',
    shortLabel: 'Fluids',
    hint: 'Inspect engine bay and ground for oil, coolant or other leaks.'
  },
  {
    key: 'transmission_clutch',
    category: 'Drive test',
    title: 'Transmission / clutch operates smoothly',
    shortLabel: 'Gearbox',
    hint: 'No slipping, hard shifts, clutch chatter or delayed engagement.'
  },
  {
    key: 'steering_suspension',
    category: 'Drive test',
    title: 'Steering, alignment and suspension feel sound',
    shortLabel: 'Steer',
    hint: 'Check for pulling, vibration, knocking or poor damping over bumps.'
  },
  {
    key: 'road_brakes',
    category: 'Drive test',
    title: 'Braking performance feels straight and stable',
    shortLabel: 'Stop',
    hint: 'Vehicle should brake firmly without pulling, pulsation or grinding.'
  },
  {
    key: 'keys_accessories',
    category: 'Commercial',
    title: 'Keys, manuals and included accessories confirmed',
    shortLabel: 'Keys',
    hint: 'Ask about spare key, winter wheels, charging cables or included extras.'
  },
  {
    key: 'lease_terms_verified',
    category: 'Commercial',
    title: 'Lease terms and fees clearly explained',
    shortLabel: 'Lease',
    hint: 'Confirm mileage limit, fees, residual payment, term options and rate basis.'
  }
] as const satisfies readonly ChecklistDefinition[];

export type ChecklistKey = (typeof CHECKLIST_ITEMS)[number]['key'];

export type ChecklistItem = (typeof CHECKLIST_ITEMS)[number];

export type ChecklistState = Record<ChecklistKey, boolean>;

export interface LeaseOffer {
  downpaymentChf: number | null;
  monthly48Chf: number | null;
  monthly60Chf: number | null;
  rest48Chf: number | null;
  rest60Chf: number | null;
  effectiveInterestRate48Pct: number | null;
  effectiveInterestRate60Pct: number | null;
}

export interface VehicleRecord {
  id: string;
  brand: Brand;
  model: string;
  modelYear: number | null;
  enginePowerKw: number | null;
  buyPriceChf: number | null;
  sellingPriceChf: number | null;
  mileageKm: number | null;
  garageName: string;
  location: string;
  vin: string;
  inspectedAt: string;
  conditionSummary: string;
  inspectionNotes: string;
  checklist: ChecklistState;
  leaseOffer: LeaseOffer;
  createdAt: string;
  updatedAt: string;
}
