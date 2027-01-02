import { findVehicleModelMatch } from '../data/boschLabourRates';
import type {
  BillDraft,
  BillItemDraft,
  FieldErrors,
  SavedBill,
  SavedBillItem,
} from '../types/billing';

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizePhone(value: string): string {
  return value.replace(/\D/g, '').slice(0, 10);
}

export function normalizePinCode(value: string): string {
  return value.replace(/\D/g, '').slice(0, 6);
}

export function extractPinCodeFromAddress(address: string): string {
  if (!address) return '';
  const match = address.match(/\b([1-9][0-9]{5})\b(?!.*\b[1-9][0-9]{5}\b)/);
  return match ? match[1] : '';
}

export function mergeAddressWithPin(address: string, pinCode?: string): string {
  const cleanAddress = address.trim();
  const cleanPin = normalizePinCode(pinCode || '');
  if (!cleanPin) return cleanAddress;
  if (!cleanAddress) return cleanPin;
  if (cleanAddress.includes(cleanPin)) return cleanAddress;
  return `${cleanAddress}, ${cleanPin}`;
}

export function normalizeVehicleReg(value: string): string {
  return value.toUpperCase().replace(/\s+/g, ' ').trimStart();
}

export function toNumber(value: string | number | null | undefined): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : 0;
  }
  if (!value) return 0;
  const parsed = Number(String(value).replace(/,/g, '').trim());
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function formatRupees(value: number | null | undefined, showDecimals = false): string {
  const amount = typeof value === 'number' && Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: showDecimals ? 2 : amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatINR(value: number | null | undefined): string {
  return `₹${formatRupees(value)}`;
}

export function formatDisplayDate(isoDate: string | null | undefined): string {
  if (!isoDate) return '-';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function createEmptyItemRow(): BillItemDraft {
  return {
    localId: generateId(),
    particulars: '',
    qty: '1',
    rate: '',
    labour: '',
  };
}

export function createEmptyBillDraft(): BillDraft {
  return {
    client_request_id: generateId(),
    bill_type: 'Cash Bill',
    status: 'Open',
    customer_name: '',
    customer_phone: '',
    customer_address: '',
    customer_pincode: '',
    customer_email: '',
    customer_type: '',
    preferred_language: '',
    vehicle_reg: '',
    vehicle_model: '',
    vehicle_group: '',
    paint_type: 'Metallic',
    km: '',
    date_received: getTodayISO(),
    date_delivered: '',
    items: [createEmptyItemRow()],
    notes: '',
    checkup_due: '',
    service_due: '',
    technician: '',
    adviser: '',
  };
}

export function billToDraft(bill: SavedBill): BillDraft {
  const mappedItems: BillItemDraft[] =
    bill.items.length > 0
      ? bill.items.map((item) => ({
          localId: item.id || generateId(),
          particulars: item.particulars,
          qty: String(item.qty),
          rate: item.rate > 0 ? String(item.rate) : '',
          labour: item.labour > 0 ? String(item.labour) : '',
        }))
      : [createEmptyItemRow()];

  return {
    id: bill.id,
    client_request_id: bill.client_request_id,
    bill_no: bill.bill_no,
    bill_type: bill.bill_type,
    status: bill.status,
    customer_name: bill.customer_name,
    customer_phone: bill.customer_phone,
    customer_address: bill.customer_address,
    customer_pincode: extractPinCodeFromAddress(bill.customer_address),
    customer_email: bill.customer_email,
    customer_type: bill.customer_type || '',
    preferred_language: bill.preferred_language || '',
    vehicle_reg: bill.vehicle_reg,
    vehicle_model: bill.vehicle_model,
    vehicle_group: findVehicleModelMatch(bill.vehicle_model)?.group || '',
    paint_type: 'Metallic',
    km: bill.km !== null && bill.km !== undefined ? String(bill.km) : '',
    date_received: bill.date_received ? bill.date_received.slice(0, 10) : getTodayISO(),
    date_delivered: bill.date_delivered ? bill.date_delivered.slice(0, 10) : '',
    items: mappedItems,
    notes: bill.notes,
    checkup_due: bill.checkup_due,
    service_due: bill.service_due,
    technician: bill.technician,
    adviser: bill.adviser,
  };
}

export function computeBillTotals(items: BillItemDraft[]) {
  let partsTotal = 0;
  let labourTotal = 0;
  const computedItems: SavedBillItem[] = [];

  for (const row of items) {
    const particulars = row.particulars.trim();
    if (!particulars) continue;
    const qty = roundMoney(toNumber(row.qty));
    const rate = roundMoney(toNumber(row.rate));
    const labour = roundMoney(toNumber(row.labour));
    const amount = roundMoney(qty * rate);
    partsTotal += amount;
    labourTotal += labour;
    computedItems.push({
      sl_no: computedItems.length + 1,
      particulars,
      qty,
      rate,
      amount,
      labour,
    });
  }

  partsTotal = roundMoney(partsTotal);
  labourTotal = roundMoney(labourTotal);
  const grandTotal = roundMoney(partsTotal + labourTotal);

  return {
    partsTotal,
    labourTotal,
    grandTotal,
    computedItems,
  };
}

export function validateBillDraft(draft: BillDraft): FieldErrors {
  const errors: FieldErrors = {};

  if (!draft.customer_name.trim()) {
    errors.customer_name = 'Enter customer name.';
  }

  const digits = draft.customer_phone.replace(/\D/g, '');
  if (!digits) {
    errors.customer_phone = 'Enter 10-digit phone number.';
  } else if (digits.length !== 10) {
    errors.customer_phone = 'Phone number must be exactly 10 digits.';
  }

  const email = draft.customer_email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.customer_email = 'Enter a valid email address or leave it blank.';
  }

  const pin = (draft.customer_pincode || '').replace(/\D/g, '');
  if (pin && pin.length !== 6) {
    errors.customer_pincode = 'PIN code must be 6 digits or left blank.';
  }

  if (!draft.vehicle_reg.trim()) {
    errors.vehicle_reg = 'Enter vehicle registration number.';
  }

  if (!draft.vehicle_model.trim()) {
    errors.vehicle_model = 'Enter vehicle model.';
  }

  if (draft.km.trim() && (!/^\d+$/.test(draft.km.trim()) || Number(draft.km.trim()) < 0)) {
    errors.km = 'Enter KM as a whole number.';
  }

  if (!draft.date_received) {
    errors.date_received = 'Select date received.';
  }

  if (draft.date_delivered && draft.date_received && draft.date_delivered < draft.date_received) {
    errors.date_delivered = 'Date delivered cannot be before date received.';
  }

  const hasItem = draft.items.some((item) => item.particulars.trim().length > 0);
  if (!hasItem) {
    errors.items = 'Add at least one part or work item before previewing.';
  }

  return errors;
}

export function sanitizeFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
}
