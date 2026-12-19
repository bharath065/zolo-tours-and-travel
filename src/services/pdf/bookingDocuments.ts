import { jsPDF } from 'jspdf';
import type { BookingRecord } from '@/types';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

export type DocumentKind = 'ticket' | 'voucher' | 'invoice';

function buildBookingPdfDoc(booking: BookingRecord, kind: DocumentKind): { doc: jsPDF; filename: string } {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const width = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(20, 32, 28); // #14201C Deep Ink
  doc.rect(0, 0, width, 96, 'F');

  doc.setTextColor(199, 174, 125); // #C7AE7D Antique Brass
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('ZOLO TOURS & TRAVELS', 40, 44);

  doc.setTextColor(244, 242, 236);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('FROM INDIA TO ANYWHERE IN THE WORLD  |  FRONTEND DEMO DOCUMENT', 40, 64);

  const labelMap: Record<DocumentKind, string> = {
    ticket:
      booking.serviceType === 'flights'
        ? 'E-TICKET (DEMO)'
        : booking.serviceType === 'trains'
          ? 'RAIL E-TICKET (DEMO)'
          : 'BUS E-TICKET (DEMO)',
    voucher:
      booking.serviceType === 'hotels'
        ? 'HOTEL ACCOMMODATION VOUCHER (DEMO)'
        : 'HOLIDAY BOOKING VOUCHER (DEMO)',
    invoice: 'TAX INVOICE SUMMARY (DEMO)',
  };

  doc.setFillColor(230, 182, 79);
  doc.rect(40, 112, width - 80, 28, 'F');
  doc.setTextColor(7, 16, 22);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(labelMap[kind], 52, 130);

  // Reference & Status
  let y = 168;
  doc.setTextColor(20, 30, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Booking Reference: ${booking.reference}`, 40, y);
  doc.setFont('helvetica', 'normal');
  doc.text(`Demo Status: ${booking.status.toUpperCase()}`, width - 220, y);

  y += 22;
  doc.text(`Service / Package: ${booking.itemTitle}`, 40, y);
  y += 18;
  doc.text(`Route / Location: ${booking.route}`, 40, y);
  y += 18;
  doc.text(
    `Travel Date: ${formatReadableDate(booking.travelDate)}${
      booking.returnDate ? `  ->  Return: ${formatReadableDate(booking.returnDate)}` : ''
    }`,
    40,
    y,
  );
  y += 18;
  doc.text(`Supplier Reference: ${booking.supplierName} — ${booking.supplierStatus}`, 40, y);

  if (booking.selectedSeats && booking.selectedSeats.length > 0) {
    y += 18;
    doc.text(`Selected Bus Seats: ${booking.selectedSeats.join(', ')}`, 40, y);
  }
  if (booking.boardingPoint) {
    y += 18;
    doc.text(`Boarding Point: ${booking.boardingPoint}`, 40, y);
  }
  if (booking.hotelRateType) {
    y += 18;
    doc.text(
      `Hotel Rate Policy: ${
        booking.hotelRateType === 'refundable' ? 'Refundable Flexible Rate' : 'Non-Refundable Saver Rate'
      }`,
      40,
      y,
    );
  }

  // Travellers
  y += 30;
  doc.setFont('helvetica', 'bold');
  doc.text(`Travellers (${booking.passengerCount})`, 40, y);
  y += 8;
  doc.setDrawColor(210, 214, 218);
  doc.line(40, y, width - 40, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  booking.travellers.forEach((t, idx) => {
    doc.text(
      `${idx + 1}. ${t.fullName}  (${t.gender}, Age ${t.age})${t.passportNumber ? ` — Passport: ${t.passportNumber}` : ''}`,
      44,
      y,
    );
    y += 16;
  });

  // Price Breakdown
  y += 16;
  doc.setFont('helvetica', 'bold');
  doc.text('Price Summary (Illustrative Demo Calculation)', 40, y);
  y += 8;
  doc.line(40, y, width - 40, y);
  y += 20;
  doc.setFont('helvetica', 'normal');

  const rows: Array<[string, string]> = [
    ['Base Fare / Package Total', formatInrExact(booking.basePriceInr)],
    ['Service Fee (2%)', formatInrExact(booking.serviceFeeInr)],
    ['Taxes (5%)', formatInrExact(booking.taxesInr)],
    [
      `Add-ons (${booking.selectedAddons.length > 0 ? booking.selectedAddons.join(', ') : 'None'})`,
      formatInrExact(booking.addonsInr),
    ],
  ];

  rows.forEach(([label, val]) => {
    doc.text(label, 44, y);
    doc.text(val, width - 130, y);
    y += 18;
  });

  if (booking.payAtPropertyInr && booking.payAtPropertyInr > 0) {
    doc.text('Payable Directly at Property (Excluded from Online Total)', 44, y);
    doc.text(formatInrExact(booking.payAtPropertyInr), width - 130, y);
    y += 18;
  }

  y += 6;
  doc.setDrawColor(230, 182, 79);
  doc.line(40, y, width - 40, y);
  y += 20;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Total Paid Now (Demo)', 44, y);
  doc.text(formatInrExact(booking.totalPayableInr), width - 130, y);

  // Disclaimer footer
  const footerY = doc.internal.pageSize.getHeight() - 72;
  doc.setFillColor(248, 247, 243);
  doc.rect(40, footerY - 14, width - 80, 52, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(120, 75, 10);
  doc.text('IMPORTANT FRONTEND DEMONSTRATION DISCLAIMER', 50, footerY + 2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(70, 75, 80);
  doc.text(
    'This PDF was generated locally in your browser by the Zolo tours & travels frontend prototype. It is NOT a live airline,',
    50,
    footerY + 16,
  );
  doc.text(
    'hotel, rail, or bus supplier ticket, nor a tax-valid payment receipt. No real payment or reservation was executed.',
    50,
    footerY + 28,
  );

  const filename = `${booking.reference}-${kind}-demo.pdf`;
  return { doc, filename };
}

export function downloadBookingDocument(booking: BookingRecord, kind: DocumentKind): string {
  const { doc, filename } = buildBookingPdfDoc(booking, kind);
  doc.save(filename);
  return filename;
}

export async function shareBookingDocument(
  booking: BookingRecord,
  kind: DocumentKind,
): Promise<'shared' | 'downloaded'> {
  const { doc, filename } = buildBookingPdfDoc(booking, kind);
  const blob = doc.output('blob');
  const file = new File([blob], filename, { type: 'application/pdf' });

  if (typeof navigator !== 'undefined' && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        title: `Zolo Demo Document — ${booking.reference}`,
        text: `${booking.itemTitle} (${booking.route}) — Frontend Demo Document`,
        files: [file],
      });
      return 'shared';
    } catch {
      // Fallback to download if user cancels share or browser rejects
    }
  }

  doc.save(filename);
  return 'downloaded';
}

export function buildMailtoDocumentHandoff(booking: BookingRecord, kind: DocumentKind): string {
  const subject = encodeURIComponent(`Zolo ${kind.toUpperCase()} (Demo) — ${booking.reference}`);
  const body = encodeURIComponent(
    `Hello,\n\nPlease find my Zolo tours & travels demonstration ${kind} details below:\n\n` +
      `Reference: ${booking.reference}\n` +
      `Item: ${booking.itemTitle}\n` +
      `Route: ${booking.route}\n` +
      `Travel Date: ${formatReadableDate(booking.travelDate)}\n` +
      `Travellers: ${booking.passengerCount}\n` +
      `Total (Demo): ${formatInrExact(booking.totalPayableInr)}\n` +
      `Status: ${booking.status}\n\n` +
      `Note: Please manually attach the downloaded PDF file (${booking.reference}-${kind}-demo.pdf), as browser mailto links cannot attach files automatically.\n`,
  );
  return `mailto:${booking.customerEmail || ''}?subject=${subject}&body=${body}`;
}
