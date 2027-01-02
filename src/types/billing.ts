import type { PaintFinish, VehicleGroupCode } from '../data/boschLabourRates';

export type BillType = 'Estimate' | 'Cash Bill';
export type BillStatus = 'Open' | 'Paid' | 'Cancelled';
export type PartCategory = 'Part' | 'Work' | 'Replacement';
export type CustomerType = 'New' | 'Old';
export type PreferredLanguage =
  | 'Tamil'
  | 'Telugu'
  | 'Hindi'
  | 'Malayalam'
  | 'Kannada';

export const CUSTOMER_TYPE_OPTIONS: CustomerType[] = ['New', 'Old'];
export const LANGUAGE_OPTIONS: PreferredLanguage[] = [
  'Tamil',
  'Telugu',
  'Hindi',
  'Malayalam',
  'Kannada',
];

export const SHOP_INFO = {
  name: 'HARI AUTOMOBILES',
  tagline: 'Multi Brand Car Service Centre',
  address:
    'Saint Antony Road Centre Bus Stop, Kada Agrahara Main Rd, Opp. Lovedale, Anagalapura, Bengaluru 560077.',
  phoneLine: 'Phone 9916397689 / 8971194430.',
  emailLine: 'Email Hariautomobiles456@gmail.com',
  phones: '9916397689 / 8971194430',
  email: 'Hariautomobiles456@gmail.com',
  signatory: 'For Hari Automobiles',
  logoUrl: '/assets/aistudio/hari-dark-D2QwU2dC_54005ea8.png',
  logoWidth: 923,
  logoHeight: 621,
} as const;

export interface StaffProfile {
  user_id: string;
  email: string;
  full_name: string;
  role: 'owner' | 'staff';
}

export interface CatalogItem {
  id: string;
  name: string;
  category: PartCategory;
  last_rate: number | null;
  updated_at?: string;
}

export interface BillItemDraft {
  localId: string;
  particulars: string;
  qty: string;
  rate: string;
  labour: string;
  boschServiceId?: string;
  labourModule?: string;
  labourUnitRate?: number | null;
  labourStatus?: 'fixed' | 'man_hour' | 'not_listed' | 'no_group';
  labourManualOverride?: boolean;
  labourReviewFlag?: string;
}

export interface BillDraft {
  id?: string;
  client_request_id: string;
  bill_no?: string;
  bill_type: BillType;
  status: BillStatus;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_pincode?: string;
  customer_email: string;
  customer_type: CustomerType | '';
  preferred_language: PreferredLanguage | '';
  vehicle_reg: string;
  vehicle_model: string;
  vehicle_group?: VehicleGroupCode | '';
  paint_type?: PaintFinish;
  km: string;
  date_received: string;
  date_delivered: string;
  items: BillItemDraft[];
  notes: string;
  checkup_due: string;
  service_due: string;
  technician: string;
  adviser: string;
}

export interface SavedBillItem {
  id?: string;
  sl_no: number;
  particulars: string;
  qty: number;
  rate: number;
  amount: number;
  labour: number;
}

export interface SavedBill {
  id: string;
  client_request_id: string;
  bill_no: string;
  bill_type: BillType;
  status: BillStatus;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_email: string;
  customer_type: CustomerType | '';
  preferred_language: PreferredLanguage | '';
  vehicle_reg: string;
  vehicle_model: string;
  km: number | null;
  date_received: string;
  date_delivered: string | null;
  parts_total: number;
  labour_total: number;
  grand_total: number;
  notes: string;
  checkup_due: string;
  service_due: string;
  technician: string;
  adviser: string;
  created_at: string;
  items: SavedBillItem[];
}

export interface LookupSuggestion {
  matchedBy: 'phone' | 'vehicle';
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_email: string;
  customer_type: CustomerType | '';
  preferred_language: PreferredLanguage | '';
  vehicle_reg: string;
  vehicle_model: string;
  last_km: number | null;
}

export interface FieldErrors {
  customer_name?: string;
  customer_phone?: string;
  customer_pincode?: string;
  customer_email?: string;
  vehicle_reg?: string;
  vehicle_model?: string;
  km?: string;
  date_received?: string;
  date_delivered?: string;
  items?: string;
}

export interface AnalyzedJobCardItem {
  particulars: string;
  matched_catalog_name: string;
  matched_from_db: boolean;
  rate_from_db: boolean;
  qty: number;
  rate: number;
  labour: number;
}

export interface AnalyzedJobCard {
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  customer_email: string;
  vehicle_reg: string;
  vehicle_model: string;
  km: string;
  date_received: string;
  date_delivered: string;
  bill_type: BillType | '';
  technician: string;
  adviser: string;
  checkup_due: string;
  service_due: string;
  customer_problems: string[];
  adviser_problems: string[];
  notes: string;
  items: AnalyzedJobCardItem[];
  unclear_notes: string[];
}
