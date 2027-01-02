import { SEED_PARTS_LIST } from '../data/seedParts';
import {
  CUSTOMER_TYPE_OPTIONS,
  LANGUAGE_OPTIONS,
  type BillDraft,
  type BillStatus,
  type CatalogItem,
  type CustomerType,
  type LookupSuggestion,
  type PartCategory,
  type PreferredLanguage,
  type SavedBill,
  type SavedBillItem,
  type StaffProfile,
} from '../types/billing';
import {
  computeBillTotals,
  generateId,
  mergeAddressWithPin,
  normalizeName,
  normalizePhone,
  normalizeVehicleReg,
  roundMoney,
} from './format';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_BILLS_KEY = 'hari_auto_bills_v1';
const STORAGE_PARTS_KEY = 'hari_auto_parts_v1';
const STORAGE_COUNTERS_KEY = 'hari_auto_counters_v1';

function readLocalParts(): CatalogItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_PARTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CatalogItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed below
  }
  const seeded: CatalogItem[] = SEED_PARTS_LIST.map((item) => ({
    ...item,
    id: generateId(),
    updated_at: new Date().toISOString(),
  }));
  writeLocalParts(seeded);
  return seeded;
}

function writeLocalParts(parts: CatalogItem[]): void {
  window.localStorage.setItem(STORAGE_PARTS_KEY, JSON.stringify(parts));
}

function readLocalBills(): SavedBill[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_BILLS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedBill[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalBills(bills: SavedBill[]): void {
  window.localStorage.setItem(STORAGE_BILLS_KEY, JSON.stringify(bills));
}

function nextLocalBillNo(billType: 'Estimate' | 'Cash Bill', dateReceived: string): string {
  const prefix = billType === 'Estimate' ? 'EST' : 'HA';
  const year = dateReceived.slice(0, 4) || String(new Date().getFullYear());
  const counterKey = `${prefix}-${year}`;
  let counters: Record<string, number> = {};
  try {
    counters = JSON.parse(window.localStorage.getItem(STORAGE_COUNTERS_KEY) || '{}');
  } catch {
    counters = {};
  }
  const next = (counters[counterKey] || 0) + 1;
  counters[counterKey] = next;
  window.localStorage.setItem(STORAGE_COUNTERS_KEY, JSON.stringify(counters));
  return `${prefix}-${year}-${String(next).padStart(4, '0')}`;
}

function mapSupabaseBill(row: Record<string, unknown>, rawItems: Record<string, unknown>[]): SavedBill {
  const items: SavedBillItem[] = rawItems
    .map((item) => ({
      id: String(item.id ?? ''),
      sl_no: Number(item.sl_no ?? 0),
      particulars: String(item.particulars ?? ''),
      qty: Number(item.qty ?? 0),
      rate: Number(item.rate ?? 0),
      amount: Number(item.amount ?? 0),
      labour: Number(item.labour ?? 0),
    }))
    .sort((a, b) => a.sl_no - b.sl_no);

  return {
    id: String(row.id),
    client_request_id: String(row.client_request_id),
    bill_no: String(row.bill_no),
    bill_type: row.bill_type === 'Estimate' ? 'Estimate' : 'Cash Bill',
    status:
      row.status === 'Paid' || row.status === 'Cancelled' ? row.status : 'Open',
    customer_name: String(row.customer_name ?? ''),
    customer_phone: String(row.customer_phone ?? ''),
    customer_address: String(row.customer_address ?? ''),
    customer_email: String(row.customer_email ?? ''),
    customer_type: CUSTOMER_TYPE_OPTIONS.includes(row.customer_type as CustomerType)
      ? (row.customer_type as CustomerType)
      : '',
    preferred_language: LANGUAGE_OPTIONS.includes(row.preferred_language as PreferredLanguage)
      ? (row.preferred_language as PreferredLanguage)
      : '',
    vehicle_reg: String(row.vehicle_reg ?? ''),
    vehicle_model: String(row.vehicle_model ?? ''),
    km: row.km === null || row.km === undefined ? null : Number(row.km),
    date_received: String(row.date_received ?? ''),
    date_delivered: row.date_delivered ? String(row.date_delivered) : null,
    parts_total: Number(row.parts_total ?? 0),
    labour_total: Number(row.labour_total ?? 0),
    grand_total: Number(row.grand_total ?? 0),
    notes: String(row.notes ?? ''),
    checkup_due: String(row.checkup_due ?? ''),
    service_due: String(row.service_due ?? ''),
    technician: String(row.technician ?? ''),
    adviser: String(row.adviser ?? ''),
    created_at: String(row.created_at ?? new Date().toISOString()),
    items,
  };
}

function humanizeError(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object' && 'message' in err) {
    return String((err as { message: unknown }).message);
  }
  return 'Something went wrong. Please try again.';
}

export async function getApprovedStaffProfile(): Promise<StaffProfile | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || !sessionData.session?.user) return null;

  const user = sessionData.session.user;
  const { data, error } = await supabase
    .from('staff_users')
    .select('user_id, email, full_name, role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    user_id: String(data.user_id),
    email: String(data.email),
    full_name: String(data.full_name || ''),
    role: data.role === 'owner' ? 'owner' : 'staff',
  };
}

export async function signInStaff(email: string, password: string): Promise<StaffProfile> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured yet.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid email or password.');
  }

  const profile = await getApprovedStaffProfile();
  if (!profile) {
    await supabase.auth.signOut();
    throw new Error(
      'This account is not approved for Hari Automobiles staff access. Ask the owner to add your email in staff_users.'
    );
  }

  return profile;
}

export async function signOutStaff(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.auth.signOut();
}

export async function fetchPartsList(): Promise<CatalogItem[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('parts_catalog')
      .select('id, name, category, last_rate, updated_at')
      .order('category', { ascending: true })
      .order('name', { ascending: true });

    if (error) {
      throw new Error(`Could not load parts list: ${error.message}`);
    }

    return (data || []).map((row) => ({
      id: String(row.id),
      name: String(row.name),
      category:
        row.category === 'Work' || row.category === 'Replacement'
          ? row.category
          : 'Part',
      last_rate:
        row.last_rate === null || row.last_rate === undefined
          ? null
          : Number(row.last_rate),
      updated_at: row.updated_at ? String(row.updated_at) : undefined,
    }));
  }

  return readLocalParts().sort((a, b) => a.name.localeCompare(b.name));
}

export async function addPartItem(input: {
  name: string;
  category: PartCategory;
  last_rate: number | null;
}): Promise<CatalogItem> {
  const cleanName = input.name.trim().replace(/\s+/g, ' ');
  if (!cleanName) throw new Error('Enter an item name.');
  const norm = normalizeName(cleanName);
  const rate =
    input.last_rate !== null && Number.isFinite(input.last_rate) && input.last_rate >= 0
      ? roundMoney(input.last_rate)
      : null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('parts_catalog')
      .upsert(
        {
          name: cleanName,
          normalized_name: norm,
          category: input.category,
          last_rate: rate,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'normalized_name' }
      )
      .select('id, name, category, last_rate, updated_at')
      .single();

    if (error) throw new Error(`Could not save item: ${error.message}`);
    return {
      id: String(data.id),
      name: String(data.name),
      category: data.category as PartCategory,
      last_rate: data.last_rate === null ? null : Number(data.last_rate),
      updated_at: String(data.updated_at),
    };
  }

  const parts = readLocalParts();
  const existingIdx = parts.findIndex((p) => normalizeName(p.name) === norm);
  const record: CatalogItem = {
    id: existingIdx >= 0 ? parts[existingIdx].id : generateId(),
    name: cleanName,
    category: input.category,
    last_rate: rate,
    updated_at: new Date().toISOString(),
  };
  if (existingIdx >= 0) {
    parts[existingIdx] = record;
  } else {
    parts.push(record);
  }
  writeLocalParts(parts);
  return record;
}

export async function updatePartItem(item: CatalogItem): Promise<CatalogItem> {
  const cleanName = item.name.trim().replace(/\s+/g, ' ');
  if (!cleanName) throw new Error('Enter an item name.');
  const norm = normalizeName(cleanName);
  const rate =
    item.last_rate !== null && Number.isFinite(item.last_rate) && item.last_rate >= 0
      ? roundMoney(item.last_rate)
      : null;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('parts_catalog')
      .update({
        name: cleanName,
        normalized_name: norm,
        category: item.category,
        last_rate: rate,
        updated_at: new Date().toISOString(),
      })
      .eq('id', item.id)
      .select('id, name, category, last_rate, updated_at')
      .single();

    if (error) throw new Error(`Could not update item: ${error.message}`);
    return {
      id: String(data.id),
      name: String(data.name),
      category: data.category as PartCategory,
      last_rate: data.last_rate === null ? null : Number(data.last_rate),
      updated_at: String(data.updated_at),
    };
  }

  const parts = readLocalParts();
  const idx = parts.findIndex((p) => p.id === item.id);
  if (idx < 0) throw new Error('Item not found.');
  const updated: CatalogItem = {
    ...parts[idx],
    name: cleanName,
    category: item.category,
    last_rate: rate,
    updated_at: new Date().toISOString(),
  };
  parts[idx] = updated;
  writeLocalParts(parts);
  return updated;
}

export async function deletePartItem(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('parts_catalog').delete().eq('id', id);
    if (error) throw new Error(`Could not delete item: ${error.message}`);
    return;
  }

  const parts = readLocalParts().filter((p) => p.id !== id);
  writeLocalParts(parts);
}

export async function fetchAllBills(): Promise<SavedBill[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('bills')
      .select('*, bill_items(*)')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Could not load jobs: ${error.message}`);
    }

    return (data || []).map((row) => {
      const record = row as Record<string, unknown>;
      const rawItems = Array.isArray(record.bill_items)
        ? (record.bill_items as Record<string, unknown>[])
        : [];
      return mapSupabaseBill(record, rawItems);
    });
  }

  return readLocalBills().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function saveBill(draft: BillDraft): Promise<SavedBill> {
  const { partsTotal, labourTotal, grandTotal, computedItems } = computeBillTotals(
    draft.items
  );
  const cleanPhone = normalizePhone(draft.customer_phone);
  const cleanAddress = mergeAddressWithPin(draft.customer_address, draft.customer_pincode);
  const cleanReg = normalizeVehicleReg(draft.vehicle_reg).trim();
  const kmValue = draft.km.trim() ? Number(draft.km.trim()) : null;

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.rpc('save_bill_with_items', {
        p_bill: {
          id: draft.id || null,
          client_request_id: draft.client_request_id,
          bill_type: draft.bill_type,
          status: draft.status,
          customer_name: draft.customer_name.trim(),
          customer_phone: cleanPhone,
          customer_address: cleanAddress,
          customer_email: draft.customer_email.trim(),
          customer_type: draft.customer_type || '',
          preferred_language: draft.preferred_language || '',
          vehicle_reg: cleanReg,
          vehicle_model: draft.vehicle_model.trim(),
          km: kmValue === null ? '' : String(kmValue),
          date_received: draft.date_received,
          date_delivered: draft.date_delivered || '',
          notes: draft.notes.trim(),
          checkup_due: draft.checkup_due.trim(),
          service_due: draft.service_due.trim(),
          technician: draft.technician.trim(),
          adviser: draft.adviser.trim(),
        },
        p_items: computedItems.map((item) => ({
          particulars: item.particulars,
          qty: item.qty,
          rate: item.rate,
          labour: item.labour,
        })),
      });

      if (error) {
        throw new Error(error.message);
      }

      const payload = data as {
        bill: Record<string, unknown>;
        items: Record<string, unknown>[];
      };
      const mapped = mapSupabaseBill(payload.bill, payload.items || []);

      // Ensure customer_type and preferred_language are persisted even if the
      // deployed save_bill_with_items RPC predates those columns.
      const desiredType: CustomerType | '' = draft.customer_type || '';
      const desiredLang: PreferredLanguage | '' = draft.preferred_language || '';
      if (
        mapped.customer_type !== desiredType ||
        mapped.preferred_language !== desiredLang
      ) {
        const { error: patchError } = await supabase
          .from('bills')
          .update({
            customer_type: desiredType,
            preferred_language: desiredLang,
            updated_at: new Date().toISOString(),
          })
          .eq('id', mapped.id);

        if (!patchError) {
          mapped.customer_type = desiredType;
          mapped.preferred_language = desiredLang;
          if (payload.bill.customer_id) {
            await supabase
              .from('customers')
              .update({
                customer_type: desiredType,
                preferred_language: desiredLang,
                updated_at: new Date().toISOString(),
              })
              .eq('id', String(payload.bill.customer_id));
          }
        }
      }

      return mapped;
    } catch (err) {
      throw new Error(
        `Could not save the bill. Your typed details are still safe. (${humanizeError(err)})`
      );
    }
  }

  // Browser preview storage mode when Supabase env vars are not configured yet
  const bills = readLocalBills();

  // Idempotency guard for new bills (no duplicates on double submit)
  if (!draft.id) {
    const duplicate = bills.find((b) => b.client_request_id === draft.client_request_id);
    if (duplicate) return duplicate;
  }

  let saved: SavedBill;
  if (draft.id) {
    const existingIdx = bills.findIndex((b) => b.id === draft.id);
    if (existingIdx < 0) {
      throw new Error('Could not find this job to update.');
    }
    const existing = bills[existingIdx];
    saved = {
      ...existing,
      bill_type: draft.bill_type,
      status: draft.status,
      customer_name: draft.customer_name.trim(),
      customer_phone: cleanPhone,
      customer_address: cleanAddress,
      customer_email: draft.customer_email.trim(),
      customer_type: draft.customer_type || '',
      preferred_language: draft.preferred_language || '',
      vehicle_reg: cleanReg,
      vehicle_model: draft.vehicle_model.trim(),
      km: kmValue,
      date_received: draft.date_received,
      date_delivered: draft.date_delivered || null,
      parts_total: partsTotal,
      labour_total: labourTotal,
      grand_total: grandTotal,
      notes: draft.notes.trim(),
      checkup_due: draft.checkup_due.trim(),
      service_due: draft.service_due.trim(),
      technician: draft.technician.trim(),
      adviser: draft.adviser.trim(),
      items: computedItems.map((item) => ({ ...item, id: generateId() })),
    };
    bills[existingIdx] = saved;
  } else {
    saved = {
      id: generateId(),
      client_request_id: draft.client_request_id,
      bill_no: nextLocalBillNo(draft.bill_type, draft.date_received),
      bill_type: draft.bill_type,
      status: draft.status,
      customer_name: draft.customer_name.trim(),
      customer_phone: cleanPhone,
      customer_address: cleanAddress,
      customer_email: draft.customer_email.trim(),
      customer_type: draft.customer_type || '',
      preferred_language: draft.preferred_language || '',
      vehicle_reg: cleanReg,
      vehicle_model: draft.vehicle_model.trim(),
      km: kmValue,
      date_received: draft.date_received,
      date_delivered: draft.date_delivered || null,
      parts_total: partsTotal,
      labour_total: labourTotal,
      grand_total: grandTotal,
      notes: draft.notes.trim(),
      checkup_due: draft.checkup_due.trim(),
      service_due: draft.service_due.trim(),
      technician: draft.technician.trim(),
      adviser: draft.adviser.trim(),
      created_at: new Date().toISOString(),
      items: computedItems.map((item) => ({ ...item, id: generateId() })),
    };
    bills.unshift(saved);
  }

  writeLocalBills(bills);

  // Remember new items and update last rates automatically
  const parts = readLocalParts();
  let partsChanged = false;
  for (const item of computedItems) {
    const norm = normalizeName(item.particulars);
    const idx = parts.findIndex((p) => normalizeName(p.name) === norm);
    if (idx >= 0) {
      if (item.rate > 0 && parts[idx].last_rate !== item.rate) {
        parts[idx] = {
          ...parts[idx],
          last_rate: item.rate,
          updated_at: new Date().toISOString(),
        };
        partsChanged = true;
      }
    } else {
      parts.push({
        id: generateId(),
        name: item.particulars,
        category: item.rate > 0 ? 'Part' : 'Work',
        last_rate: item.rate > 0 ? item.rate : null,
        updated_at: new Date().toISOString(),
      });
      partsChanged = true;
    }
  }
  if (partsChanged) {
    writeLocalParts(parts);
  }

  return saved;
}

export async function updateBillStatus(billId: string, status: BillStatus): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from('bills')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', billId);
    if (error) {
      throw new Error(`Could not update status: ${error.message}`);
    }
    return;
  }

  const bills = readLocalBills();
  const idx = bills.findIndex((b) => b.id === billId);
  if (idx < 0) throw new Error('Job not found.');
  bills[idx] = { ...bills[idx], status };
  writeLocalBills(bills);
}

export async function updateBillCustomerInfo(
  billId: string,
  patch: {
    customer_type?: CustomerType | '';
    preferred_language?: PreferredLanguage | '';
  }
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.customer_type !== undefined) {
      updatePayload.customer_type = patch.customer_type;
    }
    if (patch.preferred_language !== undefined) {
      updatePayload.preferred_language = patch.preferred_language;
    }

    const { data, error } = await supabase
      .from('bills')
      .update(updatePayload)
      .eq('id', billId)
      .select('customer_id')
      .maybeSingle();

    if (error) {
      if (
        error.message.includes('customer_type') ||
        error.message.includes('preferred_language')
      ) {
        throw new Error(
          'Your Supabase database needs the Customer Type & Language columns. Run supabase/migration_customer_type_language.sql in Supabase SQL Editor and try again.'
        );
      }
      throw new Error(`Could not update customer details: ${error.message}`);
    }

    if (data?.customer_id) {
      const customerPayload: Record<string, unknown> = {
        updated_at: new Date().toISOString(),
      };
      if (patch.customer_type !== undefined) {
        customerPayload.customer_type = patch.customer_type;
      }
      if (patch.preferred_language !== undefined) {
        customerPayload.preferred_language = patch.preferred_language;
      }
      await supabase
        .from('customers')
        .update(customerPayload)
        .eq('id', String(data.customer_id));
    }
    return;
  }

  const bills = readLocalBills();
  const idx = bills.findIndex((b) => b.id === billId);
  if (idx < 0) throw new Error('Job not found.');
  bills[idx] = {
    ...bills[idx],
    ...(patch.customer_type !== undefined ? { customer_type: patch.customer_type } : {}),
    ...(patch.preferred_language !== undefined
      ? { preferred_language: patch.preferred_language }
      : {}),
  };
  writeLocalBills(bills);
}

export async function deleteBill(billId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    // Line items in bill_items are automatically deleted via ON DELETE CASCADE.
    const { error } = await supabase.from('bills').delete().eq('id', billId);
    if (error) {
      throw new Error(`Could not delete job: ${error.message}`);
    }
    return;
  }

  const bills = readLocalBills().filter((b) => b.id !== billId);
  writeLocalBills(bills);
}

export function findLookupFromBills(
  bills: SavedBill[],
  phoneInput: string,
  regInput: string,
  currentBillId?: string
): LookupSuggestion | null {
  const cleanPhone = normalizePhone(phoneInput);
  const cleanReg = regInput.toUpperCase().replace(/\s+/g, '');

  const candidates = bills.filter((b) => !currentBillId || b.id !== currentBillId);

  if (cleanReg.length >= 5) {
    const match = candidates.find(
      (b) => b.vehicle_reg.toUpperCase().replace(/\s+/g, '') === cleanReg
    );
    if (match) {
      return {
        matchedBy: 'vehicle',
        customer_name: match.customer_name,
        customer_phone: match.customer_phone,
        customer_address: match.customer_address,
        customer_email: match.customer_email,
        customer_type: 'Old',
        preferred_language: match.preferred_language || '',
        vehicle_reg: match.vehicle_reg,
        vehicle_model: match.vehicle_model,
        last_km: match.km,
      };
    }
  }

  if (cleanPhone.length === 10) {
    const match = candidates.find((b) => b.customer_phone === cleanPhone);
    if (match) {
      return {
        matchedBy: 'phone',
        customer_name: match.customer_name,
        customer_phone: match.customer_phone,
        customer_address: match.customer_address,
        customer_email: match.customer_email,
        customer_type: 'Old',
        preferred_language: match.preferred_language || '',
        vehicle_reg: match.vehicle_reg,
        vehicle_model: match.vehicle_model,
        last_km: match.km,
      };
    }
  }

  return null;
}
