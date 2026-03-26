import { CHECKLIST_ITEMS, type ChecklistItem, type ChecklistState } from '$lib/types';

export function createEmptyChecklist(): ChecklistState {
  return Object.fromEntries(CHECKLIST_ITEMS.map((item) => [item.key, false])) as ChecklistState;
}

export function checkedChecklistCount(checklist: ChecklistState): number {
  return CHECKLIST_ITEMS.filter((item) => checklist[item.key]).length;
}

export function checklistProgress(checklist: ChecklistState): number {
  return Math.round((checkedChecklistCount(checklist) / CHECKLIST_ITEMS.length) * 100);
}

export function groupedChecklistItems(): Map<string, ChecklistItem[]> {
  const grouped = new Map<string, ChecklistItem[]>();

  for (const item of CHECKLIST_ITEMS) {
    const existing = grouped.get(item.category) ?? [];
    existing.push(item);
    grouped.set(item.category, existing);
  }

  return grouped;
}

export function leaseTotalCost(
    leaseOffer: {
      downpaymentChf: number | null;
      monthly48Chf: number | null;
      monthly60Chf: number | null;
      rest48Chf: number | null;
      rest60Chf: number | null;
    },
    months: 48 | 60
): number | null {
  const downpayment = leaseOffer.downpaymentChf ?? 0;

  if (months === 48) {
    if (leaseOffer.monthly48Chf == null) return null;
    return downpayment + leaseOffer.monthly48Chf * 48 + (leaseOffer.rest48Chf ?? 0);
  }

  if (leaseOffer.monthly60Chf == null) return null;
  return downpayment + leaseOffer.monthly60Chf * 60 + (leaseOffer.rest60Chf ?? 0);
}