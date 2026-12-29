import * as XLSX from 'xlsx';
import type { SavedBill } from '../types/billing';
import { formatDisplayDate, getTodayISO } from './format';

export function exportJobsToExcel(bills: SavedBill[]): string {
  const jobsRows = bills.map((bill) => ({
    'Bill No': bill.bill_no,
    Date: formatDisplayDate(bill.date_received),
    'Date Delivered': bill.date_delivered ? formatDisplayDate(bill.date_delivered) : '',
    Type: bill.bill_type,
    Name: bill.customer_name,
    Phone: bill.customer_phone,
    Address: bill.customer_address,
    Email: bill.customer_email,
    Vehicle: bill.vehicle_reg,
    Model: bill.vehicle_model,
    KM: bill.km ?? '',
    Parts: bill.parts_total,
    Labour: bill.labour_total,
    Total: bill.grand_total,
    Status: bill.status,
    'Check-up Due': bill.checkup_due,
    'Service Due': bill.service_due,
    Technician: bill.technician,
    Adviser: bill.adviser,
    Notes: bill.notes,
  }));

  const itemsRows = bills.flatMap((bill) =>
    bill.items.map((item) => ({
      'Bill No': bill.bill_no,
      Date: formatDisplayDate(bill.date_received),
      Vehicle: bill.vehicle_reg,
      Customer: bill.customer_name,
      'Sl No': item.sl_no,
      Particulars: item.particulars,
      Qty: item.qty,
      Rate: item.rate,
      Amount: item.amount,
      Labour: item.labour,
      'Line Total': item.amount + item.labour,
    }))
  );

  const wb = XLSX.utils.book_new();
  const jobsSheet = XLSX.utils.json_to_sheet(jobsRows);
  const itemsSheet = XLSX.utils.json_to_sheet(itemsRows);

  jobsSheet['!cols'] = [
    { wch: 15 },
    { wch: 12 },
    { wch: 13 },
    { wch: 11 },
    { wch: 22 },
    { wch: 13 },
    { wch: 26 },
    { wch: 24 },
    { wch: 15 },
    { wch: 18 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 12 },
    { wch: 11 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 16 },
    { wch: 30 },
  ];

  itemsSheet['!cols'] = [
    { wch: 15 },
    { wch: 12 },
    { wch: 15 },
    { wch: 20 },
    { wch: 7 },
    { wch: 34 },
    { wch: 8 },
    { wch: 11 },
    { wch: 12 },
    { wch: 11 },
    { wch: 12 },
  ];

  XLSX.utils.book_append_sheet(wb, jobsSheet, 'Jobs');
  XLSX.utils.book_append_sheet(wb, itemsSheet, 'Items');

  const filename = `Hari_Automobiles_Jobs_${getTodayISO()}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}
