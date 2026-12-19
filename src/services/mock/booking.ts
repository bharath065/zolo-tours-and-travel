import type { BookingRecord, BookingStatus, SearchServiceType, TravellerDetail } from '@/types';
import { addDaysIso, safeReadStorage, safeWriteStorage } from '@/utils/storage';

export const BOOKING_STORAGE_KEY = 'saes-demo-bookings';

export const INITIAL_DEMO_BOOKINGS: BookingRecord[] = [
  {
    id: 'bk-demo-1',
    reference: 'SAES-KRL-84920',
    serviceType: 'package',
    itemTitle: 'Slow Days in Kerala — Boutique Backwaters',
    route: 'Kochi → Munnar → Alleppey',
    travelDate: addDaysIso(28),
    travellers: [
      { fullName: 'Aarav Sundaram', age: 34, gender: 'Male', email: 'demo@saestravels.com', phone: '+91 98400 12345' },
      { fullName: 'Kavya Sundaram', age: 31, gender: 'Female' },
    ],
    passengerCount: 2,
    basePriceInr: 69000,
    serviceFeeInr: 1380,
    taxesInr: 3450,
    addonsInr: 799,
    selectedAddons: ['Flex / Change Protection'],
    totalPayableInr: 74629,
    paymentMethod: 'UPI',
    paymentStatus: 'Verified (Demo)',
    supplierName: 'Zolo Curated Holidays (Demo)',
    supplierStatus: 'Confirmed (Demo)',
    status: 'confirmed',
    createdAt: addDaysIso(-4),
    channel: 'Website',
    customerName: 'Aarav Sundaram',
    customerEmail: 'demo@saestravels.com',
  },
  {
    id: 'bk-demo-2',
    reference: 'SAES-HTL-51204',
    serviceType: 'hotels',
    itemTitle: 'Taj Lake Palace Heritage',
    route: 'Udaipur, Rajasthan',
    travelDate: addDaysIso(19),
    returnDate: addDaysIso(22),
    travellers: [
      { fullName: 'Priya Ramakrishnan', age: 29, gender: 'Female', email: 'priya.r@example.com', phone: '+91 98401 55667' },
    ],
    passengerCount: 1,
    basePriceInr: 28000,
    serviceFeeInr: 560,
    taxesInr: 1400,
    addonsInr: 499,
    selectedAddons: ['Travel Assistance'],
    payAtPropertyInr: 750,
    totalPayableInr: 30459,
    paymentMethod: 'Card',
    paymentStatus: 'Verified (Demo)',
    supplierName: 'TBO Hotels (Demo)',
    supplierStatus: 'Supplier Response Timeout (Demo)',
    status: 'recovery-required',
    createdAt: addDaysIso(-2),
    hotelRateType: 'refundable',
    channel: 'Website',
    customerName: 'Priya Ramakrishnan',
    customerEmail: 'priya.r@example.com',
    recoveryReason: 'Payment verified (Demo) but supplier confirmation timed out',
    recoveryOwner: 'Ops Desk A',
    recoveryAge: '4h 15m',
  },
  {
    id: 'bk-demo-3',
    reference: 'SAES-FLT-39011',
    serviceType: 'flights',
    itemTitle: 'Emirates EK 545 — Chennai to London',
    route: 'Chennai → London',
    travelDate: addDaysIso(-22),
    travellers: [
      { fullName: 'Ramesh Krishnan', age: 45, gender: 'Male', email: 'ramesh.k@example.com', phone: '+91 98840 77889' },
    ],
    passengerCount: 1,
    basePriceInr: 46500,
    serviceFeeInr: 930,
    taxesInr: 2325,
    addonsInr: 0,
    selectedAddons: [],
    totalPayableInr: 49755,
    paymentMethod: 'Netbanking',
    paymentStatus: 'Verified (Demo)',
    supplierName: 'Tripjack Air (Demo)',
    supplierStatus: 'Ticketed (Demo)',
    status: 'completed',
    createdAt: addDaysIso(-40),
    channel: 'B2B',
    customerName: 'Ramesh Krishnan',
    customerEmail: 'ramesh.k@example.com',
  },
];

export function getDemoBookings(): BookingRecord[] {
  const existing = safeReadStorage<BookingRecord[] | null>(BOOKING_STORAGE_KEY, null);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    safeWriteStorage(BOOKING_STORAGE_KEY, INITIAL_DEMO_BOOKINGS);
    return INITIAL_DEMO_BOOKINGS;
  }
  return existing;
}

export function saveDemoBookings(records: BookingRecord[]): void {
  safeWriteStorage(BOOKING_STORAGE_KEY, records);
}

export function getSupplierDemoLabel(serviceType: SearchServiceType | 'package'): string {
  switch (serviceType) {
    case 'flights':
      return 'Tripjack Air (Demo)';
    case 'hotels':
      return 'TBO Hotels (Demo)';
    case 'buses':
      return 'redBus SeatSeller (Demo)';
    case 'trains':
      return 'IRCTC Partner Rail (Demo)';
    case 'cruises':
      return 'Cordelia / Maritime Desk (Demo)';
    default:
      return 'Zolo Curated Holidays (Demo)';
  }
}

export interface CreateMockBookingInput {
  serviceType: SearchServiceType | 'package';
  itemTitle: string;
  route: string;
  travelDate: string;
  returnDate?: string;
  travellers: TravellerDetail[];
  basePriceInr: number;
  serviceFeeInr: number;
  taxesInr: number;
  addonsInr: number;
  selectedAddons: string[];
  payAtPropertyInr?: number;
  totalPayableInr: number;
  paymentMethod: 'UPI' | 'Card' | 'Netbanking';
  selectedSeats?: string[];
  boardingPoint?: string;
  hotelRateType?: 'refundable' | 'non-refundable';
}

export function createMockBooking(input: CreateMockBookingInput): BookingRecord {
  const prefix = input.serviceType.slice(0, 3).toUpperCase();
  const refNum = Math.floor(10000 + Math.random() * 89999);
  const primary = input.travellers[0];

  const record: BookingRecord = {
    id: `bk-${Date.now()}`,
    reference: `SAES-${prefix}-${refNum}`,
    serviceType: input.serviceType,
    itemTitle: input.itemTitle,
    route: input.route,
    travelDate: input.travelDate,
    returnDate: input.returnDate,
    travellers: input.travellers,
    passengerCount: input.travellers.length,
    basePriceInr: input.basePriceInr,
    serviceFeeInr: input.serviceFeeInr,
    taxesInr: input.taxesInr,
    addonsInr: input.addonsInr,
    selectedAddons: input.selectedAddons,
    payAtPropertyInr: input.payAtPropertyInr,
    totalPayableInr: input.totalPayableInr,
    paymentMethod: input.paymentMethod,
    paymentStatus: 'Pending',
    supplierName: getSupplierDemoLabel(input.serviceType),
    supplierStatus: 'Awaiting Payment (Demo)',
    status: 'awaiting-payment',
    createdAt: new Date().toISOString().split('T')[0],
    selectedSeats: input.selectedSeats,
    boardingPoint: input.boardingPoint,
    hotelRateType: input.hotelRateType,
    channel: 'Website',
    customerName: primary?.fullName || 'Demo Traveller',
    customerEmail: primary?.email || 'demo@saestravels.com',
  };

  const current = getDemoBookings();
  const updated = [record, ...current];
  saveDemoBookings(updated);
  return record;
}

export function processMockPayment(bookingId: string): BookingRecord | null {
  const current = getDemoBookings();
  let updatedRecord: BookingRecord | null = null;
  const next = current.map((item) => {
    if (item.id !== bookingId) return item;
    updatedRecord = {
      ...item,
      paymentStatus: 'Verified (Demo)',
      supplierStatus: 'Confirmed (Demo)',
      status: 'confirmed',
    };
    return updatedRecord;
  });
  saveDemoBookings(next);
  return updatedRecord;
}

export function updateMockBookingStatus(
  bookingId: string,
  status: BookingStatus,
  overrides?: Partial<BookingRecord>,
): BookingRecord[] {
  const current = getDemoBookings();
  const next = current.map((item) =>
    item.id === bookingId
      ? {
          ...item,
          status,
          ...overrides,
        }
      : item,
  );
  saveDemoBookings(next);
  return next;
}
