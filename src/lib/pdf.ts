import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SHOP_INFO, type SavedBill } from '../types/billing';
import { formatDisplayDate, formatRupees, sanitizeFilename } from './format';

const NAVY: [number, number, number] = [15, 41, 82]; // #0F2952
const TEXT_DARK: [number, number, number] = [15, 23, 42];
const TEXT_MUTED: [number, number, number] = [71, 85, 105];
const BORDER_LIGHT: [number, number, number] = [203, 213, 225];
const SURFACE_SOFT: [number, number, number] = [243, 247, 252];

let cachedLogoDataUrl: string | null | undefined;

async function loadLogoDataUrl(): Promise<string | null> {
  if (cachedLogoDataUrl !== undefined) {
    return cachedLogoDataUrl;
  }

  try {
    const response = await fetch(SHOP_INFO.logoUrl);
    if (!response.ok) {
      cachedLogoDataUrl = null;
      return null;
    }
    const blob = await response.blob();
    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () =>
        resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
    cachedLogoDataUrl = dataUrl;
    return dataUrl;
  } catch {
    cachedLogoDataUrl = null;
    return null;
  }
}

export async function buildBillPdf(
  bill: SavedBill
): Promise<{ doc: jsPDF; filename: string }> {
  const logoDataUrl = await loadLogoDataUrl();
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const aspectRatio = SHOP_INFO.logoHeight / SHOP_INFO.logoWidth;

  const drawShopHeader = () => {
    const topY = 11;
    const logoW = 38;
    const logoH = logoW * aspectRatio; // ~25.56mm

    let textStartX = margin;
    let textWidth = contentWidth;
    let blockBottomY = topY;

    if (logoDataUrl) {
      doc.addImage(logoDataUrl, 'PNG', margin, topY, logoW, logoH, 'hari-logo', 'FAST');
      textStartX = margin + logoW + 6;
      textWidth = contentWidth - logoW - 6;
      blockBottomY = topY + logoH;
    }

    const alignMode = logoDataUrl ? 'left' : 'center';
    const anchorX = logoDataUrl ? textStartX : pageWidth / 2;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    const addrLines = doc.splitTextToSize(SHOP_INFO.address, textWidth);
    const textBlockHeight = 6 + 4.8 + addrLines.length * 3.7 + 4.2;
    const textTopY = logoDataUrl
      ? topY + Math.max(4.5, (logoH - textBlockHeight) / 2 + 4.5)
      : topY + 5;

    let ty = textTopY;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(17);
    doc.setTextColor(...NAVY);
    doc.text(SHOP_INFO.name, anchorX, ty, { align: alignMode });

    ty += 5.4;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.8);
    doc.setTextColor(...TEXT_DARK);
    doc.text(SHOP_INFO.tagline, anchorX, ty, { align: alignMode });

    ty += 4.6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(addrLines, anchorX, ty, { align: alignMode });

    ty += addrLines.length * 3.7;
    doc.text(`${SHOP_INFO.phoneLine}  |  ${SHOP_INFO.emailLine}`, anchorX, ty, {
      align: alignMode,
    });

    const ruleY = Math.max(blockBottomY, ty + 2) + 3;
    doc.setDrawColor(...NAVY);
    doc.setLineWidth(0.7);
    doc.line(margin, ruleY, pageWidth - margin, ruleY);
    return ruleY;
  };

  const ruleY = drawShopHeader();

  // Document type and bill info band
  let y = ruleY + 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...NAVY);
  doc.text(bill.bill_type.toUpperCase(), margin, y);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...TEXT_DARK);
  doc.text(`Bill No: ${bill.bill_no}`, pageWidth - margin, y, { align: 'right' });

  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TEXT_MUTED);
  doc.text(`Status: ${bill.status}`, margin, y);
  doc.text(
    `Date Received: ${formatDisplayDate(bill.date_received)}   |   Date Delivered: ${
      bill.date_delivered ? formatDisplayDate(bill.date_delivered) : '-'
    }`,
    pageWidth - margin,
    y,
    { align: 'right' }
  );

  y += 4;

  // Customer & Vehicle details box
  const boxTop = y;
  const colMid = margin + contentWidth / 2;

  const customerMetaText = [
    bill.customer_type ? `${bill.customer_type} customer` : '',
    bill.preferred_language || '',
  ]
    .filter(Boolean)
    .join(' · ');

  const addressText = bill.customer_address ? bill.customer_address : '-';
  const addressLines = doc.splitTextToSize(addressText, contentWidth / 2 - 26);
  const extraLines =
    (bill.customer_email ? 1 : 0) + (customerMetaText ? 1 : 0);
  const leftHeight = 20 + extraLines * 4.2 + Math.max(1, addressLines.length) * 4;
  const rightHeight = 28;
  const boxHeight = Math.max(leftHeight, rightHeight);

  doc.setFillColor(...SURFACE_SOFT);
  doc.rect(margin, boxTop, contentWidth, boxHeight, 'F');
  doc.setDrawColor(...BORDER_LIGHT);
  doc.setLineWidth(0.25);
  doc.rect(margin, boxTop, contentWidth, boxHeight);
  doc.line(colMid, boxTop, colMid, boxTop + boxHeight);

  const drawLabelValue = (
    x: number,
    rowY: number,
    label: string,
    value: string,
    maxW: number
  ) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(label, x, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...TEXT_DARK);
    const wrapped = doc.splitTextToSize(value || '-', maxW);
    doc.text(wrapped, x + 21, rowY);
    return wrapped.length;
  };

  let ly = boxTop + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text('CUSTOMER DETAILS', margin + 3, ly);
  ly += 5;
  ly += drawLabelValue(margin + 3, ly, 'Name:', bill.customer_name, contentWidth / 2 - 27) * 4.2;
  ly += drawLabelValue(margin + 3, ly, 'Phone:', bill.customer_phone, contentWidth / 2 - 27) * 4.2;
  if (bill.customer_email) {
    ly += drawLabelValue(margin + 3, ly, 'Email:', bill.customer_email, contentWidth / 2 - 27) * 4.2;
  }
  ly += drawLabelValue(margin + 3, ly, 'Address:', addressText, contentWidth / 2 - 27) * 4.2;
  if (customerMetaText) {
    drawLabelValue(margin + 3, ly, 'Info:', customerMetaText, contentWidth / 2 - 27);
  }

  let ry = boxTop + 5.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text('VEHICLE DETAILS', colMid + 3, ry);
  ry += 5;
  ry += drawLabelValue(colMid + 3, ry, 'Reg No:', bill.vehicle_reg, contentWidth / 2 - 27) * 4.2;
  ry += drawLabelValue(colMid + 3, ry, 'Model:', bill.vehicle_model, contentWidth / 2 - 27) * 4.2;
  drawLabelValue(
    colMid + 3,
    ry,
    'KM Reading:',
    bill.km !== null && bill.km !== undefined ? bill.km.toLocaleString('en-IN') : '-',
    contentWidth / 2 - 27
  );

  // Helper for continuation page header (page 2+)
  const drawContinuationHeader = () => {
    let labelX = margin;
    if (logoDataUrl) {
      const miniW = 13;
      const miniH = miniW * aspectRatio;
      doc.addImage(logoDataUrl, 'PNG', margin, 4.5, miniW, miniH, 'hari-logo', 'FAST');
      labelX = margin + miniW + 2.5;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...NAVY);
    doc.text(`${SHOP_INFO.name}  —  ${bill.bill_type} ${bill.bill_no}`, labelX, 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(`${bill.vehicle_reg}  ·  ${bill.customer_name}`, pageWidth - margin, 11, {
      align: 'right',
    });
    doc.setDrawColor(...BORDER_LIGHT);
    doc.setLineWidth(0.25);
    doc.line(margin, 14, pageWidth - margin, 14);
  };

  // Item table matching exact required columns:
  // Sl No, Particulars, Labour, Qty, Rate, Amount
  const tableRows = bill.items.map((item) => [
    String(item.sl_no),
    item.particulars,
    item.labour > 0 ? formatRupees(item.labour, true) : '-',
    String(item.qty),
    item.rate > 0 ? formatRupees(item.rate, true) : '-',
    item.amount > 0 ? formatRupees(item.amount, true) : '-',
  ]);

  autoTable(doc, {
    startY: boxTop + boxHeight + 6,
    head: [['Sl No', 'Particulars', 'Labour (Rs)', 'Qty', 'Rate (Rs)', 'Amount (Rs)']],
    body: tableRows,
    margin: { left: margin, right: margin, top: 19, bottom: 20 },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.8,
      cellPadding: 2.6,
      textColor: TEXT_DARK,
      lineColor: BORDER_LIGHT,
      lineWidth: 0.2,
      valign: 'middle',
    },
    headStyles: {
      fillColor: NAVY,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.6,
      halign: 'left',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 13 },
      1: { halign: 'left', cellWidth: 'auto' },
      2: { halign: 'right', cellWidth: 25 },
      3: { halign: 'center', cellWidth: 15 },
      4: { halign: 'right', cellWidth: 24 },
      5: { halign: 'right', cellWidth: 27 },
    },
    didDrawPage: (data) => {
      if (data.pageNumber > 1) {
        drawContinuationHeader();
      }
    },
  });

  const lastTableY =
    ((doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      boxTop + boxHeight + 30) + 6;

  // Ensure totals + notes + signature block fit cleanly without awkward splitting
  let footerY = lastTableY;
  const neededHeight = 56;
  if (footerY + neededHeight > pageHeight - 16) {
    doc.addPage();
    drawContinuationHeader();
    footerY = 21;
  }

  // Totals block (right side)
  const totalsWidth = 74;
  const totalsX = pageWidth - margin - totalsWidth;

  doc.setDrawColor(...BORDER_LIGHT);
  doc.setLineWidth(0.25);
  doc.rect(totalsX, footerY, totalsWidth, 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...TEXT_MUTED);
  doc.text('Parts Total', totalsX + 3, footerY + 6.5);
  doc.text('Labour Total', totalsX + 3, footerY + 13);

  doc.setTextColor(...TEXT_DARK);
  doc.text(`Rs. ${formatRupees(bill.parts_total, true)}`, totalsX + totalsWidth - 3, footerY + 6.5, {
    align: 'right',
  });
  doc.text(`Rs. ${formatRupees(bill.labour_total, true)}`, totalsX + totalsWidth - 3, footerY + 13, {
    align: 'right',
  });

  doc.setFillColor(...NAVY);
  doc.rect(totalsX, footerY + 16, totalsWidth, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  doc.text('Grand Total', totalsX + 3, footerY + 21.3);
  doc.text(
    `Rs. ${formatRupees(bill.grand_total, true)}`,
    totalsX + totalsWidth - 3,
    footerY + 21.3,
    { align: 'right' }
  );

  // Notes & service handover details (left side)
  const notesMaxW = contentWidth - totalsWidth - 6;
  let ny = footerY + 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...NAVY);
  doc.text('NOTES & SERVICE DUE', margin, ny);
  ny += 4.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(...TEXT_DARK);
  const noteText = bill.notes || '-';
  const wrappedNotes = doc.splitTextToSize(noteText, notesMaxW);
  doc.text(wrappedNotes, margin, ny);
  ny += wrappedNotes.length * 4 + 2;

  const metaLines: string[] = [];
  if (bill.checkup_due) metaLines.push(`Check-up due: ${bill.checkup_due}`);
  if (bill.service_due) metaLines.push(`Service due: ${bill.service_due}`);
  if (bill.technician) metaLines.push(`Technician: ${bill.technician}`);
  if (bill.adviser) metaLines.push(`Adviser: ${bill.adviser}`);
  if (metaLines.length > 0) {
    doc.setFontSize(8.1);
    doc.setTextColor(...TEXT_MUTED);
    for (const line of metaLines) {
      doc.text(line, margin, ny);
      ny += 4;
    }
  }

  // Signature block
  const sigY = Math.max(footerY + 38, ny + 10);
  doc.setDrawColor(...BORDER_LIGHT);
  doc.line(margin, sigY - 8, pageWidth - margin, sigY - 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TEXT_MUTED);
  doc.text('Customer Signature', margin, sigY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...TEXT_DARK);
  doc.text(
    `Adviser: ${bill.adviser || '________________'}`,
    pageWidth / 2,
    sigY + 6,
    { align: 'center' }
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...NAVY);
  doc.text(SHOP_INFO.signatory, pageWidth - margin, sigY, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(...TEXT_MUTED);
  doc.text('Authorised Signatory', pageWidth - margin, sigY + 6, { align: 'right' });

  // Page numbers
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth / 2, pageHeight - 7, {
      align: 'center',
    });
  }

  const filename = sanitizeFilename(`${bill.bill_no}_${bill.vehicle_reg}`) + '.pdf';
  return { doc, filename };
}

export async function downloadBillPdf(bill: SavedBill): Promise<string> {
  const { doc, filename } = await buildBillPdf(bill);
  doc.save(filename);
  return filename;
}

export async function shareBillPdf(bill: SavedBill): Promise<'shared' | 'downloaded'> {
  const { doc, filename } = await buildBillPdf(bill);
  const blob = doc.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });

  const nav = navigator as Navigator & {
    canShare?: (data: { files?: File[] }) => boolean;
  };

  if (typeof nav.share === 'function' && (!nav.canShare || nav.canShare({ files: [file] }))) {
    try {
      await nav.share({
        title: `${SHOP_INFO.name} - ${bill.bill_no}`,
        text: `${bill.bill_type} ${bill.bill_no} for ${bill.vehicle_reg} (${bill.customer_name}) - Rs. ${formatRupees(
          bill.grand_total,
          true
        )}`,
        files: [file],
      });
      return 'shared';
    } catch (err) {
      // User cancelled share dialog -> do not force unexpected download
      if (err instanceof Error && err.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  doc.save(filename);
  return 'downloaded';
}
