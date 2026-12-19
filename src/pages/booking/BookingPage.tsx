import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertTriangle,
  Bus,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Download,
  FileText,
  Home,
  Lock,
  RefreshCw,
  Shield,
  UserCheck,
} from 'lucide-react';
import type { BookingRecord, SearchServiceType, TravellerDetail } from '@/types';
import { useBookingsStore } from '@/stores/bookings';
import { downloadBookingDocument } from '@/services/pdf/bookingDocuments';
import { SEO } from '@/components/common/SEO';
import { Badge, BookingStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatInrExact } from '@/utils/currency';
import { addDaysIso, formatReadableDate } from '@/utils/storage';

const BUS_ROWS = [
  ['A1', 'A2', 'A3', 'A4'],
  ['B1', 'B2', 'B3', 'B4'],
  ['C1', 'C2', 'C3', 'C4'],
];
const UNAVAILABLE_SEATS = ['A3', 'B4'];
const BOARDING_POINTS = ['Koyambedu', 'Vadapalani', 'Tambaram'];
const DIAL_CODES = ['+91', '+971', '+1', '+44', '+65'];

export const BookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { createBooking, confirmDemoPayment } = useBookingsStore();

  const serviceType = (searchParams.get('type') || 'package') as SearchServiceType | 'package';
  const itemName = searchParams.get('name') || 'Slow Days in Kerala — Boutique Backwaters';
  const baseUnitPrice = Number(searchParams.get('price')) || 34500;
  const route = searchParams.get('route') || 'Kochi → Munnar → Alleppey';
  const travelDate = searchParams.get('date') || addDaysIso(28);
  const returnDate = searchParams.get('returnDate') || undefined;
  const initialPax = Math.max(1, Math.min(6, Number(searchParams.get('travellers')) || 2));
  const payAtProperty =
    Number(searchParams.get('payAtProperty')) || (serviceType === 'hotels' ? 750 : 0);
  const refundableDiff = Number(searchParams.get('refundableDiff')) || 1800;

  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1);
  const [secondsLeft, setSecondsLeft] = useState(15 * 60);

  const [travellers, setTravellers] = useState<TravellerDetail[]>(() =>
    Array.from({ length: initialPax }, (_, idx) => ({
      fullName: idx === 0 ? 'Aarav Sundaram' : '',
      age: idx === 0 ? 32 : 28,
      gender: idx === 0 ? 'Male' : 'Female',
      email: idx === 0 ? 'demo@saestravels.com' : '',
      phone: idx === 0 ? '9840012345' : '',
      dialCode: '+91',
      passportNumber: '',
    })),
  );
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [selectedSeats, setSelectedSeats] = useState<string[]>(
    serviceType === 'buses' ? ['A1'] : [],
  );
  const [boardingPoint, setBoardingPoint] = useState<string>(BOARDING_POINTS[0]);

  const [hotelRateType, setHotelRateType] = useState<'refundable' | 'non-refundable'>(
    'non-refundable',
  );
  const [fareRulesOpen, setFareRulesOpen] = useState(false);

  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Netbanking'>('UPI');
  const [flexAddon, setFlexAddon] = useState(false);
  const [assistAddon, setAssistAddon] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (stage === 4) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleRecheckQuote = () => {
    setSecondsLeft(15 * 60);
    toast.success('Demo quote timer restarted — illustrative pricing unchanged.');
  };

  const hotelUpgradeCost =
    serviceType === 'hotels' && hotelRateType === 'refundable' ? refundableDiff : 0;
  const effectiveUnitPrice = baseUnitPrice + hotelUpgradeCost;
  const passengerTotal = effectiveUnitPrice * travellers.length;
  const serviceFee = Math.round(passengerTotal * 0.02);
  const taxes = Math.round(passengerTotal * 0.05);
  const addonsCost = (flexAddon ? 799 : 0) + (assistAddon ? 499 : 0);
  const totalPayableNow = passengerTotal + serviceFee + taxes + addonsCost;

  const updateTraveller = (idx: number, patch: Partial<TravellerDetail>) => {
    setTravellers((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  };

  const toggleBusSeat = (seat: string) => {
    if (UNAVAILABLE_SEATS.includes(seat)) return;
    setSelectedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat],
    );
  };

  const validateStage1 = (): boolean => {
    const errs: Record<string, string> = {};
    travellers.forEach((t, idx) => {
      if (!t.fullName.trim() || t.fullName.trim().length < 2) {
        errs[`name-${idx}`] = 'Full name is required';
      }
      if (!t.age || t.age < 1 || t.age > 120) {
        errs[`age-${idx}`] = 'Enter age between 1 and 120';
      }
      if (idx === 0) {
        if (!t.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t.email)) {
          errs['email-0'] = 'Valid primary contact email required';
        }
        if (!t.phone || !/^\d{7,15}$/.test(t.phone.replace(/\s+/g, ''))) {
          errs['phone-0'] = 'Valid 7–15 digit phone number required';
        }
      }
    });

    if (serviceType === 'buses' && selectedSeats.length === 0) {
      errs['bus-seat'] = 'Please select at least one available bus seat';
    }

    setFormErrors(errs);
    if (Object.keys(errs).length > 0) {
      toast.error('Please fix the highlighted traveller details.');
      return false;
    }
    return true;
  };

  const handleConfirmDemoPayment = async () => {
    if (secondsLeft === 0) {
      toast.error('Demo quote timer expired. Please click Recheck Quote first.');
      return;
    }
    setIsProcessing(true);
    const selectedAddons: string[] = [];
    if (flexAddon) selectedAddons.push('Flex / Change Protection (₹799)');
    if (assistAddon) selectedAddons.push('Travel Assistance (₹499)');

    const pending = createBooking({
      serviceType,
      itemTitle: itemName,
      route,
      travelDate,
      returnDate,
      travellers,
      basePriceInr: passengerTotal,
      serviceFeeInr: serviceFee,
      taxesInr: taxes,
      addonsInr: addonsCost,
      selectedAddons,
      payAtPropertyInr: payAtProperty || undefined,
      totalPayableInr: totalPayableNow,
      paymentMethod,
      selectedSeats: serviceType === 'buses' ? selectedSeats : undefined,
      boardingPoint: serviceType === 'buses' ? boardingPoint : undefined,
      hotelRateType: serviceType === 'hotels' ? hotelRateType : undefined,
    });

    await new Promise((r) => setTimeout(r, 1200));
    const confirmed = confirmDemoPayment(pending.id) || pending;
    setConfirmedBooking(confirmed);
    setIsProcessing(false);
    setStage(4);
    toast.success(`Frontend Demo Booking Confirmed: ${confirmed.reference}`);
  };

  const STEPS = [
    { num: 1, label: 'Traveller Details' },
    { num: 2, label: 'Review' },
    { num: 3, label: 'Payment' },
    { num: 4, label: 'Confirmation' },
  ];

  const inputCls =
    'w-full rounded-md border border-ink/16 bg-paper/60 px-3.5 py-2.5 text-sm text-ink placeholder:text-stone/70 focus:border-terracotta-dark focus:bg-cream focus:outline-none';

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Booking Journey (Demo)" path="/booking" />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        {/* Demo Disclosure + Quote Timer */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-brass/45 bg-[#F2E9D5] px-5 py-3 text-xs text-[#5F4B26]">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#8F6D34]" />
            <span>
              <strong>Frontend Demo Booking Flow:</strong> No live airline, hotel, rail, or bus inventory is held and no real payment is processed.
            </span>
          </div>
          {stage < 4 && (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-ink tabular-nums">
                <Clock className="h-3.5 w-3.5 text-[#8F6D34]" />
                Quote timer:{' '}
                <strong className={secondsLeft === 0 ? 'text-[#8F2D2D]' : 'text-ink'}>
                  {formatTimer(secondsLeft)}
                </strong>
              </span>
              <button
                type="button"
                onClick={handleRecheckQuote}
                className="inline-flex items-center gap-1 rounded-md border border-[#8F6D34]/40 bg-cream px-3 py-1 text-[11px] font-medium text-ink transition-colors hover:bg-paper"
              >
                <RefreshCw className="h-3 w-3" /> Recheck Quote
              </button>
            </div>
          )}
        </div>

        {/* 4-Stage Progress Stepper */}
        <nav aria-label="Booking progress" className="mb-8">
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {STEPS.map((s) => {
              const active = stage === s.num;
              const done = stage > s.num;
              return (
                <li
                  key={s.num}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-xs transition-colors ${
                    active
                      ? 'border-ink bg-ink text-paper'
                      : done
                        ? 'border-[#263E36]/30 bg-[#E6EFEA] text-[#1F4A36]'
                        : 'border-ink/12 bg-cream text-stone'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold tabular-nums ${
                      active
                        ? 'bg-terracotta text-cream'
                        : done
                          ? 'bg-[#1F4A36] text-cream'
                          : 'bg-paper text-stone'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : s.num}
                  </span>
                  <span className="font-medium">{s.label}</span>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Stage Area */}
          <div className="lg:col-span-8">
            {/* STAGE 1 */}
            {stage === 1 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-ink/14 bg-cream p-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                      Stage 1 of 4
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-ink">
                      Traveller Details
                    </h1>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-stone">Passengers:</span>
                    <button
                      type="button"
                      aria-label="Decrease passengers"
                      onClick={() =>
                        travellers.length > 1 && setTravellers((prev) => prev.slice(0, -1))
                      }
                      className="h-8 w-8 rounded-md border border-ink/18 bg-paper font-medium text-ink hover:border-ink"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-mono font-semibold text-ink tabular-nums">
                      {travellers.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase passengers"
                      onClick={() =>
                        travellers.length < 6 &&
                        setTravellers((prev) => [
                          ...prev,
                          { fullName: '', age: 25, gender: 'Female', passportNumber: '' },
                        ])
                      }
                      className="h-8 w-8 rounded-md border border-ink/18 bg-paper font-medium text-ink hover:border-ink"
                    >
                      +
                    </button>
                  </div>
                </div>

                {travellers.map((t, idx) => (
                  <div key={idx} className="space-y-4 rounded-lg border border-ink/14 bg-cream p-6">
                    <div className="flex items-center gap-2 border-b border-ink/10 pb-3">
                      <UserCheck className="h-4 w-4 text-brass-dark" aria-hidden="true" />
                      <h2 className="font-serif text-lg font-medium text-ink">
                        Traveller {idx + 1} {idx === 0 ? '(Primary Contact)' : ''}
                      </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor={`trv-name-${idx}`}
                          className="mb-1 block text-xs font-medium text-ink/85"
                        >
                          Full Name *
                        </label>
                        <input
                          id={`trv-name-${idx}`}
                          type="text"
                          value={t.fullName}
                          onChange={(e) => updateTraveller(idx, { fullName: e.target.value })}
                          placeholder="As per Govt ID / Passport"
                          className={inputCls}
                        />
                        {formErrors[`name-${idx}`] && (
                          <p className="mt-1 text-xs text-[#8F2D2D]">{formErrors[`name-${idx}`]}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`trv-age-${idx}`}
                          className="mb-1 block text-xs font-medium text-ink/85"
                        >
                          Age *
                        </label>
                        <input
                          id={`trv-age-${idx}`}
                          type="number"
                          min={1}
                          max={120}
                          value={t.age}
                          onChange={(e) => updateTraveller(idx, { age: Number(e.target.value) })}
                          className={`${inputCls} tabular-nums`}
                        />
                        {formErrors[`age-${idx}`] && (
                          <p className="mt-1 text-xs text-[#8F2D2D]">{formErrors[`age-${idx}`]}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor={`trv-gender-${idx}`}
                          className="mb-1 block text-xs font-medium text-ink/85"
                        >
                          Gender *
                        </label>
                        <select
                          id={`trv-gender-${idx}`}
                          value={t.gender}
                          onChange={(e) =>
                            updateTraveller(idx, {
                              gender: e.target.value as 'Male' | 'Female' | 'Other',
                            })
                          }
                          className={inputCls}
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>

                    {idx === 0 && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="trv-email-0"
                            className="mb-1 block text-xs font-medium text-ink/85"
                          >
                            Contact Email *
                          </label>
                          <input
                            id="trv-email-0"
                            type="email"
                            value={t.email || ''}
                            onChange={(e) => updateTraveller(0, { email: e.target.value })}
                            placeholder="you@example.com"
                            className={inputCls}
                          />
                          {formErrors['email-0'] && (
                            <p className="mt-1 text-xs text-[#8F2D2D]">{formErrors['email-0']}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="trv-phone-0"
                            className="mb-1 block text-xs font-medium text-ink/85"
                          >
                            Mobile Phone *
                          </label>
                          <div className="flex gap-2">
                            <select
                              aria-label="Dial code"
                              value={t.dialCode || '+91'}
                              onChange={(e) => updateTraveller(0, { dialCode: e.target.value })}
                              className="w-24 rounded-md border border-ink/16 bg-paper/60 px-2 py-2.5 text-sm text-ink tabular-nums"
                            >
                              {DIAL_CODES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </select>
                            <input
                              id="trv-phone-0"
                              type="tel"
                              value={t.phone || ''}
                              onChange={(e) => updateTraveller(0, { phone: e.target.value })}
                              placeholder="9840012345"
                              className={`${inputCls} tabular-nums`}
                            />
                          </div>
                          {formErrors['phone-0'] && (
                            <p className="mt-1 text-xs text-[#8F2D2D]">{formErrors['phone-0']}</p>
                          )}
                        </div>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor={`trv-pass-${idx}`}
                        className="mb-1 block text-xs text-stone"
                      >
                        Passport Number (Optional — for International Trips)
                      </label>
                      <input
                        id={`trv-pass-${idx}`}
                        type="text"
                        value={t.passportNumber || ''}
                        onChange={(e) => updateTraveller(idx, { passportNumber: e.target.value })}
                        placeholder="Optional demo field"
                        className={inputCls}
                      />
                    </div>
                  </div>
                ))}

                {/* Bus Seat Map & Boarding Point */}
                {serviceType === 'buses' && (
                  <div className="rounded-lg border border-terracotta/40 bg-cream p-6">
                    <div className="flex items-center gap-2">
                      <Bus className="h-5 w-5 text-terracotta-dark" />
                      <h2 className="font-serif text-xl font-medium text-ink">
                        Select Bus Seats &amp; Boarding Point
                      </h2>
                    </div>
                    <p className="mt-1 text-xs text-stone">
                      Sample seat layout (A3 &amp; B4 marked unavailable). Selected seats persist into your local demo booking record.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                      <div className="rounded-md border border-ink/12 bg-paper p-4">
                        <div className="mb-3 flex justify-between text-[11px] text-stone">
                          <span>Available</span>
                          <span className="font-medium text-terracotta-dark">
                            Selected: {selectedSeats.join(', ') || 'None'}
                          </span>
                        </div>
                        <div className="space-y-2.5">
                          {BUS_ROWS.map((row, rIdx) => (
                            <div key={rIdx} className="grid grid-cols-4 gap-2.5">
                              {row.map((seat) => {
                                const unavailable = UNAVAILABLE_SEATS.includes(seat);
                                const selected = selectedSeats.includes(seat);
                                return (
                                  <button
                                    key={seat}
                                    type="button"
                                    disabled={unavailable}
                                    onClick={() => toggleBusSeat(seat)}
                                    className={`rounded-md py-2.5 font-mono text-xs font-semibold transition-colors ${
                                      unavailable
                                        ? 'cursor-not-allowed border border-ink/10 bg-ink/5 text-stone/40 line-through'
                                        : selected
                                          ? 'border border-terracotta-dark bg-terracotta-dark text-cream'
                                          : 'border border-ink/18 bg-cream text-ink hover:border-terracotta-dark'
                                    }`}
                                  >
                                    {seat}
                                  </button>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                        {formErrors['bus-seat'] && (
                          <p className="mt-2 text-xs text-[#8F2D2D]">{formErrors['bus-seat']}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="bus-boarding"
                          className="mb-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                        >
                          Boarding Point *
                        </label>
                        <select
                          id="bus-boarding"
                          value={boardingPoint}
                          onChange={(e) => setBoardingPoint(e.target.value)}
                          className={inputCls}
                        >
                          {BOARDING_POINTS.map((bp) => (
                            <option key={bp} value={bp}>
                              {bp}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button
                    size="lg"
                    onClick={() => {
                      if (validateStage1()) setStage(2);
                    }}
                  >
                    Continue to Review →
                  </Button>
                </div>
              </div>
            )}

            {/* STAGE 2 */}
            {stage === 2 && (
              <div className="space-y-5">
                <div className="flex items-center justify-between rounded-lg border border-ink/14 bg-cream p-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                      Stage 2 of 4
                    </p>
                    <h1 className="mt-1 font-serif text-3xl font-medium text-ink">
                      Review Your Demo Booking
                    </h1>
                  </div>
                  <Button variant="outline" tone="light" size="sm" onClick={() => setStage(1)}>
                    Edit Details
                  </Button>
                </div>

                <div className="space-y-4 rounded-lg border border-ink/14 bg-cream p-6">
                  <h2 className="font-serif text-2xl font-medium text-ink">{itemName}</h2>
                  <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <span className="text-stone">Route / Location: </span>
                      <strong className="text-ink">{route}</strong>
                    </div>
                    <div>
                      <span className="text-stone">Travel Date: </span>
                      <strong className="text-ink tabular-nums">
                        {formatReadableDate(travelDate)}
                        {returnDate ? ` → ${formatReadableDate(returnDate)}` : ''}
                      </strong>
                    </div>
                    {serviceType === 'buses' && (
                      <>
                        <div>
                          <span className="text-stone">Selected Seats: </span>
                          <strong className="font-mono text-terracotta-dark">
                            {selectedSeats.join(', ')}
                          </strong>
                        </div>
                        <div>
                          <span className="text-stone">Boarding Point: </span>
                          <strong className="text-ink">{boardingPoint}</strong>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="border-t border-ink/10 pt-4">
                    <h3 className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                      Travellers ({travellers.length})
                    </h3>
                    <ul className="mt-2 space-y-1.5 text-sm text-ink/85">
                      {travellers.map((t, i) => (
                        <li key={i}>
                          {i + 1}. <strong className="text-ink">{t.fullName}</strong> ({t.gender}, Age{' '}
                          {t.age})
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {serviceType === 'hotels' && (
                  <div className="rounded-lg border border-ink/14 bg-cream p-6">
                    <h3 className="font-serif text-xl font-medium text-ink">
                      Select Hotel Cancellation Policy
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => setHotelRateType('non-refundable')}
                        className={`rounded-md border p-4 text-left transition-colors ${
                          hotelRateType === 'non-refundable'
                            ? 'border-ink bg-paper'
                            : 'border-ink/14 bg-cream hover:border-ink/35'
                        }`}
                      >
                        <div className="font-semibold text-ink">Non-Refundable Saver Rate</div>
                        <p className="mt-1 text-xs text-stone">Base nightly tariff</p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setHotelRateType('refundable')}
                        className={`rounded-md border p-4 text-left transition-colors ${
                          hotelRateType === 'refundable'
                            ? 'border-ink bg-paper'
                            : 'border-ink/14 bg-cream hover:border-ink/35'
                        }`}
                      >
                        <div className="font-semibold text-ink">
                          Refundable Flexible Rate (+{formatInrExact(refundableDiff)})
                        </div>
                        <p className="mt-1 text-xs text-stone">
                          Free cancellation demo option until 48h prior
                        </p>
                      </button>
                    </div>
                  </div>
                )}

                {serviceType === 'flights' && (
                  <div className="overflow-hidden rounded-lg border border-ink/14 bg-cream">
                    <button
                      type="button"
                      aria-expanded={fareRulesOpen}
                      onClick={() => setFareRulesOpen((v) => !v)}
                      className="flex w-full items-center justify-between px-6 py-4 text-left font-serif text-lg font-medium text-ink"
                    >
                      <span>Illustrative Flight Fare Rules</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          fareRulesOpen ? 'rotate-180 text-terracotta-dark' : 'text-stone'
                        }`}
                      />
                    </button>
                    {fareRulesOpen && (
                      <div className="space-y-1.5 border-t border-ink/10 px-6 py-4 text-xs leading-relaxed text-ink/80">
                        <p>• Baggage: 15–30 kg check-in + 7 kg cabin depending on sample carrier.</p>
                        <p>• Sample rebooking fee: ₹2,750 + fare difference (demonstration terms).</p>
                        <p>• Always confirm live airline tariff rules prior to external ticketing.</p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between">
                  <Button variant="outline" tone="light" onClick={() => setStage(1)}>
                    ← Back
                  </Button>
                  <Button size="lg" onClick={() => setStage(3)}>
                    Proceed to Payment (Demo) →
                  </Button>
                </div>
              </div>
            )}

            {/* STAGE 3 */}
            {stage === 3 && (
              <div className="space-y-5">
                <div className="rounded-lg border border-ink/14 bg-cream p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                    Stage 3 of 4
                  </p>
                  <h1 className="mt-1 font-serif text-3xl font-medium text-ink">
                    Payment Demonstration
                  </h1>
                  <p className="mt-2 text-xs text-stone">
                    Simulated payment selector — no card, UPI, or bank transaction is executed.
                  </p>
                </div>

                <div className="space-y-3 rounded-lg border border-ink/14 bg-cream p-6">
                  <h2 className="font-serif text-xl font-medium text-ink">Optional Add-Ons</h2>

                  <label className="flex cursor-pointer items-center justify-between rounded-md border border-ink/14 bg-paper/60 p-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={flexAddon}
                        onChange={(e) => setFlexAddon(e.target.checked)}
                        className="h-4 w-4 accent-[#9E5A3E]"
                      />
                      <div>
                        <div className="text-sm font-medium text-ink">Flex / Change Protection</div>
                        <div className="text-xs text-stone">
                          One-time date modification waiver (Demo)
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-medium text-ink tabular-nums">+₹799</span>
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-md border border-ink/14 bg-paper/60 p-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={assistAddon}
                        onChange={(e) => setAssistAddon(e.target.checked)}
                        className="h-4 w-4 accent-[#9E5A3E]"
                      />
                      <div>
                        <div className="text-sm font-medium text-ink">24×7 Travel Assistance</div>
                        <div className="text-xs text-stone">
                          Priority itinerary support &amp; baggage delay aid (Demo)
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-medium text-ink tabular-nums">+₹499</span>
                  </label>
                </div>

                <div className="rounded-lg border border-ink/14 bg-cream p-6">
                  <h2 className="font-serif text-xl font-medium text-ink">
                    Select Payment Method (Demo)
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {(['UPI', 'Card', 'Netbanking'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m)}
                        className={`flex items-center justify-center gap-2 rounded-md border py-3.5 text-sm font-medium transition-colors ${
                          paymentMethod === m
                            ? 'border-ink bg-ink text-paper'
                            : 'border-ink/16 bg-paper text-ink hover:border-ink/45'
                        }`}
                      >
                        <CreditCard className="h-4 w-4" />
                        <span>{m}</span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-5 flex items-start gap-2.5 rounded-md border border-ink/12 bg-paper p-4 text-xs text-stone">
                    <Shield className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" />
                    <span>
                      Demo UI Security Notice: Simulates a local payment step and saves your demonstration booking to browser storage (
                      <code className="font-mono text-[11px] text-ink">saes-demo-bookings</code>).
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between gap-3">
                  <Button variant="outline" tone="light" onClick={() => setStage(2)}>
                    ← Back
                  </Button>
                  <Button
                    size="lg"
                    loading={isProcessing}
                    disabled={secondsLeft === 0}
                    icon={<Lock className="h-4 w-4" />}
                    onClick={handleConfirmDemoPayment}
                  >
                    Complete Demo Payment ({formatInrExact(totalPayableNow)})
                  </Button>
                </div>
              </div>
            )}

            {/* STAGE 4 */}
            {stage === 4 && confirmedBooking && (
              <div className="rounded-lg border border-ink/18 bg-cream p-7 sm:p-9">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/12 pb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#263E36]/25 bg-[#E6EFEA] text-[#1F4A36]">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                        Frontend Demo Confirmation
                      </p>
                      <h1 className="font-serif text-3xl font-medium text-ink">
                        Demo Booking Recorded
                      </h1>
                    </div>
                  </div>
                  <BookingStatusBadge status={confirmedBooking.status} tone="light" />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 rounded-md border border-ink/12 bg-paper p-5 text-sm sm:grid-cols-2">
                  <div>
                    <span className="block text-xs text-stone">Demo Reference</span>
                    <span className="font-mono text-lg font-semibold text-ink tabular-nums">
                      {confirmedBooking.reference}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-stone">Payment Demonstration</span>
                    <span className="font-semibold text-[#1F4A36]">
                      {confirmedBooking.paymentStatus} via {confirmedBooking.paymentMethod}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-stone">Item &amp; Route</span>
                    <span className="text-ink">{confirmedBooking.itemTitle}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-stone">Travel Date &amp; Pax</span>
                    <span className="text-ink tabular-nums">
                      {formatReadableDate(confirmedBooking.travelDate)} ·{' '}
                      {confirmedBooking.passengerCount} Traveller(s)
                    </span>
                  </div>
                  {confirmedBooking.selectedSeats && confirmedBooking.selectedSeats.length > 0 && (
                    <div>
                      <span className="block text-xs text-stone">Bus Seats &amp; Boarding</span>
                      <span className="font-mono font-medium text-terracotta-dark">
                        {confirmedBooking.selectedSeats.join(', ')} ({confirmedBooking.boardingPoint})
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-5 rounded-md border border-brass/45 bg-[#F2E9D5] p-4 text-xs text-[#5F4B26]">
                  Disclaimer: This is a local browser demonstration confirmation, NOT a supplier-issued PNR, hotel confirmation, or payment receipt.
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Button
                    icon={<Download className="h-4 w-4" />}
                    onClick={() => {
                      const docKind =
                        confirmedBooking.serviceType === 'flights' ||
                        confirmedBooking.serviceType === 'trains' ||
                        confirmedBooking.serviceType === 'buses'
                          ? 'ticket'
                          : 'voucher';
                      const file = downloadBookingDocument(confirmedBooking, docKind);
                      toast.success(`Generated ${file}`);
                    }}
                  >
                    Download Demo Document
                  </Button>
                  <Button
                    variant="secondary"
                    tone="light"
                    icon={<FileText className="h-4 w-4" />}
                    onClick={() => {
                      const file = downloadBookingDocument(confirmedBooking, 'invoice');
                      toast.success(`Generated ${file}`);
                    }}
                  >
                    Download Demo Invoice
                  </Button>
                  <Link to="/dashboard/bookings">
                    <Button variant="outline" tone="light">
                      Go to My Bookings
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    tone="light"
                    icon={<Home className="h-4 w-4" />}
                    onClick={() => navigate('/')}
                  >
                    Return Home
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Fare Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-lg border border-ink/14 bg-cream p-6">
              <Badge variant="slate" tone="light">
                {serviceType}
              </Badge>
              <h2 className="mt-3 font-serif text-2xl font-medium text-ink">{itemName}</h2>
              <p className="mt-1 text-xs text-stone">{route}</p>
              <p className="mt-1 text-xs font-medium text-terracotta-dark tabular-nums">
                {formatReadableDate(travelDate)} · {travellers.length} Traveller(s)
              </p>

              <dl className="mt-6 space-y-3 border-t border-ink/10 pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone">
                    Base ({formatInrExact(effectiveUnitPrice)} × {travellers.length})
                  </dt>
                  <dd className="font-mono text-ink tabular-nums">
                    {formatInrExact(passengerTotal)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">Service Fee (2%)</dt>
                  <dd className="font-mono text-ink tabular-nums">{formatInrExact(serviceFee)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">Estimated Taxes (5%)</dt>
                  <dd className="font-mono text-ink tabular-nums">{formatInrExact(taxes)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">Add-ons</dt>
                  <dd className="font-mono text-ink tabular-nums">{formatInrExact(addonsCost)}</dd>
                </div>

                <div className="flex justify-between border-t border-ink/15 pt-3 text-base font-semibold">
                  <dt className="text-ink">Total Payable Now (Demo)</dt>
                  <dd className="font-mono text-terracotta-dark tabular-nums">
                    {formatInrExact(totalPayableNow)}
                  </dd>
                </div>

                {payAtProperty > 0 && (
                  <div className="flex justify-between rounded-md border border-brass/35 bg-[#F2E9D5] p-3 text-xs text-[#5F4B26]">
                    <dt>Payable at Property (Excluded)</dt>
                    <dd className="font-mono font-medium tabular-nums">
                      {formatInrExact(payAtProperty)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
