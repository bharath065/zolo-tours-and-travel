import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Anchor,
  ArrowRight,
  Building2,
  Bus,
  Clock,
  Filter,
  Plane,
  SlidersHorizontal,
  Train,
  X,
} from 'lucide-react';
import {
  MOCK_BUSES,
  MOCK_CRUISES,
  MOCK_FLIGHTS,
  MOCK_HOTELS,
  MOCK_TRAINS,
} from '@/services/mock/search';
import type { SearchServiceType } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PriceDisplay, StarRating } from '@/components/ui/DisplayUtils';
import { EmptyState, SafeImage } from '@/components/ui/Feedback';
import { Tabs } from '@/components/ui/Interactive';
import { formatInrExact } from '@/utils/currency';
import { addDaysIso, formatReadableDate } from '@/utils/storage';

type SupportedSearchTab = 'flights' | 'hotels' | 'trains' | 'buses' | 'cruises';
type SortKey = 'price-asc' | 'rating-desc' | 'duration-asc';

const SERVICE_META: Record<
  SupportedSearchTab,
  { eyebrow: string; emptyTitle: string; emptyDesc: string; ctaLabel: string }
> = {
  flights: {
    eyebrow: 'Air Timetable · Sample Schedules',
    emptyTitle: 'No sample flights match',
    emptyDesc: 'Increase maximum fare or allow connecting flights to view more routes.',
    ctaLabel: 'Select Flight (Demo)',
  },
  hotels: {
    eyebrow: 'Stays & Resorts · Sample Properties',
    emptyTitle: 'No sample hotels match',
    emptyDesc: 'Try raising your maximum nightly rate filter to view more properties.',
    ctaLabel: 'Select Room (Demo)',
  },
  trains: {
    eyebrow: 'Rail Corridor · Sample Timetables',
    emptyTitle: 'No sample trains match',
    emptyDesc: 'Increase maximum fare to view all sample rail services.',
    ctaLabel: 'Book Rail (Demo)',
  },
  buses: {
    eyebrow: 'Highway Coaches · Sample Operators',
    emptyTitle: 'No sample buses match',
    emptyDesc: 'Increase maximum fare to view available sample coach services.',
    ctaLabel: 'Select Seats (Demo)',
  },
  cruises: {
    eyebrow: 'Ocean Voyages · Sample Sailings',
    emptyTitle: 'No sample cruises match',
    emptyDesc: 'Increase maximum fare or clear destination filter to see all sailings.',
    ctaLabel: 'Select Cabin (Demo)',
  },
};

export const SearchResults: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const rawType = (searchParams.get('type') || 'flights') as SearchServiceType;
  const activeTab: SupportedSearchTab =
    rawType === 'hotels' || rawType === 'trains' || rawType === 'buses' || rawType === 'cruises'
      ? rawType
      : 'flights';

  const fromParam = searchParams.get('from') || '';
  const toParam = searchParams.get('to') || '';
  const dateParam = searchParams.get('date') || addDaysIso(14);
  const destParam = searchParams.get('destination') || '';
  const checkInParam = searchParams.get('checkIn') || addDaysIso(14);
  const checkOutParam = searchParams.get('checkOut') || addDaysIso(18);
  const travellersParam = searchParams.get('travellers') || searchParams.get('guests') || '2';
  const roomsParam = searchParams.get('rooms') || '1';
  const monthParam = searchParams.get('month') || '';

  const [maxPrice, setMaxPrice] = useState<number>(100000);
  const [stopsFilter, setStopsFilter] = useState<'any' | '0' | '1' | '2'>('any');
  const [sortBy, setSortBy] = useState<SortKey>('price-asc');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const handleTabChange = (nextTab: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('type', nextTab);
    setSearchParams(nextParams);
  };

  const flights = useMemo(() => {
    return MOCK_FLIGHTS.filter((f) => {
      if (f.priceInr > maxPrice) return false;
      if (stopsFilter !== 'any' && f.stops !== Number(stopsFilter)) return false;
      if (fromParam) {
        const anyMatch = MOCK_FLIGHTS.some((x) =>
          x.from.toLowerCase().includes(fromParam.toLowerCase()),
        );
        if (anyMatch && !f.from.toLowerCase().includes(fromParam.toLowerCase())) return false;
      }
      if (toParam) {
        const anyMatch = MOCK_FLIGHTS.some((x) =>
          x.to.toLowerCase().includes(toParam.toLowerCase()),
        );
        if (anyMatch && !f.to.toLowerCase().includes(toParam.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'duration-asc') return a.durationMinutes - b.durationMinutes;
      return a.priceInr - b.priceInr;
    });
  }, [maxPrice, stopsFilter, fromParam, toParam, sortBy]);

  const hotels = useMemo(() => {
    return MOCK_HOTELS.filter((h) => {
      if (h.pricePerNightInr > maxPrice) return false;
      if (destParam) {
        const anyMatch = MOCK_HOTELS.some((x) =>
          x.location.toLowerCase().includes(destParam.toLowerCase()),
        );
        if (anyMatch && !h.location.toLowerCase().includes(destParam.toLowerCase())) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      return a.pricePerNightInr - b.pricePerNightInr;
    });
  }, [maxPrice, destParam, sortBy]);

  const trains = useMemo(() => {
    return MOCK_TRAINS.filter((t) => t.priceInr <= maxPrice).sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'duration-asc') return a.durationMinutes - b.durationMinutes;
      return a.priceInr - b.priceInr;
    });
  }, [maxPrice, sortBy]);

  const buses = useMemo(() => {
    return MOCK_BUSES.filter((b) => b.priceInr <= maxPrice).sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'duration-asc') return a.durationMinutes - b.durationMinutes;
      return a.priceInr - b.priceInr;
    });
  }, [maxPrice, sortBy]);

  const cruises = useMemo(() => {
    return MOCK_CRUISES.filter((c) => {
      if (c.priceInr > maxPrice) return false;
      if (destParam) {
        const anyMatch = MOCK_CRUISES.some(
          (x) =>
            x.fromPort.toLowerCase().includes(destParam.toLowerCase()) ||
            x.itineraryTitle.toLowerCase().includes(destParam.toLowerCase()),
        );
        if (
          anyMatch &&
          !c.fromPort.toLowerCase().includes(destParam.toLowerCase()) &&
          !c.itineraryTitle.toLowerCase().includes(destParam.toLowerCase())
        ) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'duration-asc') return a.durationMinutes - b.durationMinutes;
      return a.priceInr - b.priceInr;
    });
  }, [maxPrice, destParam, sortBy]);

  const startDemoBooking = (payload: {
    type: SupportedSearchTab;
    name: string;
    price: number;
    route: string;
    date: string;
    returnDate?: string;
    payAtProperty?: number;
    refundableDiff?: number;
  }) => {
    const params = new URLSearchParams({
      type: payload.type,
      name: payload.name,
      price: String(payload.price),
      route: payload.route,
      date: payload.date,
      travellers: travellersParam,
    });
    if (payload.returnDate) params.set('returnDate', payload.returnDate);
    if (payload.payAtProperty) params.set('payAtProperty', String(payload.payAtProperty));
    if (payload.refundableDiff) params.set('refundableDiff', String(payload.refundableDiff));
    navigate(`/booking?${params.toString()}`);
  };

  const meta = SERVICE_META[activeTab];

  const FilterSidebar = (
    <div className="space-y-6 rounded-lg border border-ink/14 bg-cream p-5">
      <div className="flex items-center justify-between border-b border-ink/10 pb-3">
        <h2 className="flex items-center gap-2 font-serif text-lg font-medium text-ink">
          <Filter className="h-4 w-4 text-brass-dark" aria-hidden="true" /> Refine Results
        </h2>
        <button
          type="button"
          onClick={() => {
            setMaxPrice(100000);
            setStopsFilter('any');
            setSortBy('price-asc');
          }}
          className="text-xs font-medium text-terracotta-dark hover:underline"
        >
          Reset
        </button>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
            Max Price
          </span>
          <span className="font-mono font-medium text-ink tabular-nums">
            {formatInrExact(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={100000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum result price"
          className="w-full accent-[#9E5A3E]"
        />
      </div>

      {activeTab === 'flights' && (
        <div>
          <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
            Flight Stops
          </span>
          <div className="space-y-2 text-xs">
            {[
              { id: 'any', label: 'Any stops' },
              { id: '0', label: 'Non-stop only' },
              { id: '1', label: '1 Stop' },
              { id: '2', label: '2 Stops' },
            ].map((opt) => (
              <label key={opt.id} className="flex cursor-pointer items-center gap-2 text-ink/85">
                <input
                  type="radio"
                  name="flight-stops"
                  checked={stopsFilter === opt.id}
                  onChange={() => setStopsFilter(opt.id as 'any' | '0' | '1' | '2')}
                  className="accent-[#9E5A3E]"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-md border border-brass/35 bg-[#F2E9D5] p-3.5 text-[11px] leading-relaxed text-[#5F4B26]">
        Illustrative Demonstration Inventory: Results are local sample schedules and fares—not live airline, rail, hotel, bus, or cruise GDS feeds.
      </div>
    </div>
  );

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title={`Search ${activeTab.toUpperCase()} Results`} path="/search" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header Summary */}
        <div className="flex flex-col justify-between gap-4 border-b border-ink/12 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
              {meta.eyebrow}
            </p>
            <h1 className="mt-1.5 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
              {activeTab === 'hotels'
                ? `Stays${destParam ? ` in ${destParam}` : ''}`
                : activeTab === 'cruises'
                  ? `Cruise Voyages${destParam ? ` — ${destParam}` : ''}`
                  : `${fromParam || 'India'} → ${toParam || 'Popular Hubs'}`}
            </h1>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-stone tabular-nums">
              {activeTab === 'hotels' ? (
                <>
                  <span>
                    Check-in: <strong className="text-ink">{formatReadableDate(checkInParam)}</strong>
                  </span>
                  <span>
                    · Check-out:{' '}
                    <strong className="text-ink">{formatReadableDate(checkOutParam)}</strong>
                  </span>
                  <span>
                    · Rooms: <strong className="text-ink">{roomsParam}</strong>
                  </span>
                  <span>
                    · Guests: <strong className="text-ink">{travellersParam}</strong>
                  </span>
                </>
              ) : (
                <>
                  <span>
                    Date: <strong className="text-ink">{formatReadableDate(dateParam)}</strong>
                  </span>
                  <span>
                    · Travellers: <strong className="text-ink">{travellersParam}</strong>
                  </span>
                  {monthParam && (
                    <span>
                      · Month: <strong className="text-ink">{monthParam}</strong>
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-ink/18 bg-cream px-4 py-2 text-xs font-medium text-ink lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-brass-dark" /> Filters
            </button>
            <select
              aria-label="Sort search results"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="rounded-md border border-ink/16 bg-cream px-3.5 py-2.5 text-xs font-medium text-ink focus:border-terracotta-dark focus:outline-none"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="rating-desc">Rating: High to Low</option>
              {activeTab !== 'hotels' && (
                <option value="duration-asc">Duration: Shortest First</option>
              )}
            </select>
          </div>
        </div>

        {/* Service Mode Tabs */}
        <div className="mt-6">
          <Tabs
            tone="light"
            activeId={activeTab}
            onChange={handleTabChange}
            tabs={[
              { id: 'flights', label: 'Flights', count: flights.length, icon: <Plane className="h-3.5 w-3.5" /> },
              { id: 'hotels', label: 'Hotels', count: hotels.length, icon: <Building2 className="h-3.5 w-3.5" /> },
              { id: 'trains', label: 'Trains', count: trains.length, icon: <Train className="h-3.5 w-3.5" /> },
              { id: 'buses', label: 'Buses', count: buses.length, icon: <Bus className="h-3.5 w-3.5" /> },
              { id: 'cruises', label: 'Cruises', count: cruises.length, icon: <Anchor className="h-3.5 w-3.5" /> },
            ]}
          />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">{FilterSidebar}</aside>

          <div className="space-y-4 lg:col-span-9">
            {/* FLIGHTS — Aviation timetable row */}
            {activeTab === 'flights' &&
              (flights.length === 0 ? (
                <EmptyState
                  icon={<Plane className="h-6 w-6" />}
                  title={meta.emptyTitle}
                  description={meta.emptyDesc}
                  actionLabel="Reset Filters"
                  onAction={() => {
                    setMaxPrice(100000);
                    setStopsFilter('any');
                  }}
                />
              ) : (
                flights.map((f) => (
                  <article
                    key={f.id}
                    className="flex flex-col justify-between gap-5 rounded-lg border border-ink/14 bg-cream p-5 transition-colors hover:border-teal/55 sm:flex-row sm:items-center sm:p-6"
                  >
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Badge variant="ocean" tone="light">
                          {f.airline}
                        </Badge>
                        <span className="font-mono text-xs text-stone tabular-nums">
                          {f.flightNumber}
                        </span>
                        <span className="text-xs text-stone">· {f.cabinClass}</span>
                      </div>

                      <div className="grid max-w-lg grid-cols-[auto_1fr_auto] items-center gap-4">
                        <div>
                          <div className="font-mono text-2xl font-semibold text-ink tabular-nums">
                            {f.departureTime}
                          </div>
                          <div className="text-xs font-medium text-stone">{f.from}</div>
                        </div>

                        <div className="flex flex-col items-center px-2">
                          <span className="font-mono text-[10px] text-stone tabular-nums">
                            {f.durationLabel}
                          </span>
                          <div className="relative my-1.5 flex w-full items-center">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                            <span className="h-[1px] flex-1 border-t border-dashed border-ink/30" />
                            <Plane className="mx-1 h-3.5 w-3.5 text-teal" aria-hidden="true" />
                            <span className="h-[1px] flex-1 border-t border-dashed border-ink/30" />
                            <span className="h-1.5 w-1.5 rounded-full bg-terracotta-dark" />
                          </div>
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-teal">
                            {f.stops === 0 ? 'Non-stop' : `${f.stops} stop`}
                          </span>
                        </div>

                        <div className="text-right">
                          <div className="font-mono text-2xl font-semibold text-ink tabular-nums">
                            {f.arrivalTime}
                          </div>
                          <div className="text-xs font-medium text-stone">{f.to}</div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-ink/10 pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                      <div className="sm:text-right">
                        <PriceDisplay
                          amountInr={f.priceInr}
                          suffix="/ pax"
                          className="font-mono text-2xl font-semibold text-ink"
                        />
                        <div className="mt-1">
                          <StarRating rating={f.rating} tone="light" />
                        </div>
                      </div>
                      <Button
                        size="sm"
                        icon={<ArrowRight className="h-3.5 w-3.5" />}
                        iconPosition="right"
                        onClick={() =>
                          startDemoBooking({
                            type: 'flights',
                            name: `${f.airline} ${f.flightNumber}`,
                            price: f.priceInr,
                            route: `${f.from} → ${f.to}`,
                            date: dateParam,
                          })
                        }
                      >
                        {meta.ctaLabel}
                      </Button>
                    </div>
                  </article>
                ))
              ))}

            {/* HOTELS — Property-led split row */}
            {activeTab === 'hotels' &&
              (hotels.length === 0 ? (
                <EmptyState
                  icon={<Building2 className="h-6 w-6" />}
                  title={meta.emptyTitle}
                  description={meta.emptyDesc}
                  actionLabel="Reset Price"
                  onAction={() => setMaxPrice(100000)}
                />
              ) : (
                hotels.map((h) => (
                  <article
                    key={h.id}
                    className="grid grid-cols-1 overflow-hidden rounded-lg border border-ink/14 bg-cream transition-colors hover:border-ink/35 sm:grid-cols-12"
                  >
                    <div className="min-h-[200px] sm:col-span-4">
                      <SafeImage
                        src={h.image}
                        alt={h.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between p-6 sm:col-span-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant="gold" tone="light">
                            {h.stars}★ Property
                          </Badge>
                          <StarRating
                            rating={h.rating}
                            reviewCount={h.reviewCount}
                            tone="light"
                          />
                        </div>
                        <h3 className="mt-2 font-serif text-2xl font-medium text-ink">{h.name}</h3>
                        <p className="text-xs text-stone">{h.location}</p>
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {h.amenities.map((am) => (
                            <span
                              key={am}
                              className="rounded-sm border border-ink/12 bg-paper px-2.5 py-1 text-[11px] text-ink/80"
                            >
                              {am}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-ink/10 pt-4">
                        <div>
                          <PriceDisplay
                            amountInr={h.pricePerNightInr}
                            suffix="/ night"
                            className="font-mono text-2xl font-semibold text-ink"
                          />
                          <p className="mt-0.5 text-[11px] text-stone tabular-nums">
                            Est. property fee: {formatInrExact(h.payAtPropertyInr)} payable at property
                          </p>
                        </div>
                        <Button
                          onClick={() =>
                            startDemoBooking({
                              type: 'hotels',
                              name: h.name,
                              price: h.pricePerNightInr,
                              route: h.location,
                              date: checkInParam,
                              returnDate: checkOutParam,
                              payAtProperty: h.payAtPropertyInr,
                              refundableDiff: h.refundableDiffInr,
                            })
                          }
                        >
                          {meta.ctaLabel}
                        </Button>
                      </div>
                    </div>
                  </article>
                ))
              ))}

            {/* TRAINS — Station-to-station corridor timeline */}
            {activeTab === 'trains' &&
              (trains.length === 0 ? (
                <EmptyState
                  icon={<Train className="h-6 w-6" />}
                  title={meta.emptyTitle}
                  description={meta.emptyDesc}
                  actionLabel="Reset Price"
                  onAction={() => setMaxPrice(100000)}
                />
              ) : (
                trains.map((tr) => (
                  <article
                    key={tr.id}
                    className="flex flex-col justify-between gap-5 rounded-lg border border-ink/14 bg-cream p-6 transition-colors hover:border-forest/50 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Badge variant="emerald" tone="light">
                          Train #{tr.number}
                        </Badge>
                        <h3 className="font-serif text-xl font-medium text-ink">{tr.name}</h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-sm text-ink">
                        <span className="font-mono font-semibold tabular-nums">
                          {tr.departureTime}
                        </span>
                        <span className="text-stone">{tr.from}</span>
                        <span className="inline-flex items-center gap-1.5 rounded-sm bg-paper px-2 py-0.5 font-mono text-[10px] text-stone tabular-nums">
                          <Clock className="h-3 w-3 text-brass-dark" aria-hidden="true" />
                          {tr.durationLabel}
                        </span>
                        <span className="font-mono font-semibold tabular-nums">
                          {tr.arrivalTime}
                        </span>
                        <span className="text-stone">{tr.to}</span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {tr.classes.map((cls) => (
                          <span
                            key={cls}
                            className="rounded-sm border border-ink/15 bg-paper px-2.5 py-1 font-mono text-[11px] font-medium text-ink"
                          >
                            {cls}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-ink/10 pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                      <PriceDisplay
                        amountInr={tr.priceInr}
                        suffix="/ pax"
                        className="font-mono text-2xl font-semibold text-ink"
                      />
                      <Button
                        size="sm"
                        onClick={() =>
                          startDemoBooking({
                            type: 'trains',
                            name: `${tr.name} (${tr.number})`,
                            price: tr.priceInr,
                            route: `${tr.from} → ${tr.to}`,
                            date: dateParam,
                          })
                        }
                      >
                        {meta.ctaLabel}
                      </Button>
                    </div>
                  </article>
                ))
              ))}

            {/* BUSES — Road corridor operator row */}
            {activeTab === 'buses' &&
              (buses.length === 0 ? (
                <EmptyState
                  icon={<Bus className="h-6 w-6" />}
                  title={meta.emptyTitle}
                  description={meta.emptyDesc}
                  actionLabel="Reset Price"
                  onAction={() => setMaxPrice(100000)}
                />
              ) : (
                buses.map((b) => (
                  <article
                    key={b.id}
                    className="flex flex-col justify-between gap-5 rounded-lg border border-ink/14 bg-cream p-6 transition-colors hover:border-terracotta/55 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Badge variant="coral" tone="light">
                          {b.operator}
                        </Badge>
                        <StarRating rating={b.rating} tone="light" />
                      </div>
                      <h3 className="font-serif text-xl font-medium text-ink">{b.busType}</h3>
                      <p className="text-sm text-ink/85 tabular-nums">
                        <strong>{b.departureTime}</strong> {b.from} →{' '}
                        <strong>{b.arrivalTime}</strong> {b.to} ·{' '}
                        <span className="font-mono text-xs text-stone">{b.durationLabel}</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {b.amenities.map((am) => (
                          <span
                            key={am}
                            className="rounded-sm border border-ink/12 bg-paper px-2.5 py-0.5 text-[11px] text-stone"
                          >
                            {am}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-ink/10 pt-4 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                      <PriceDisplay
                        amountInr={b.priceInr}
                        suffix="/ seat"
                        className="font-mono text-2xl font-semibold text-ink"
                      />
                      <Button
                        size="sm"
                        onClick={() =>
                          startDemoBooking({
                            type: 'buses',
                            name: `${b.operator} — ${b.busType}`,
                            price: b.priceInr,
                            route: `${b.from} → ${b.to}`,
                            date: dateParam,
                          })
                        }
                      >
                        {meta.ctaLabel}
                      </Button>
                    </div>
                  </article>
                ))
              ))}

            {/* CRUISES — Ocean voyage & port itinerary */}
            {activeTab === 'cruises' &&
              (cruises.length === 0 ? (
                <EmptyState
                  icon={<Anchor className="h-6 w-6" />}
                  title={meta.emptyTitle}
                  description={meta.emptyDesc}
                  actionLabel="Reset Filters"
                  onAction={() => setMaxPrice(100000)}
                />
              ) : (
                cruises.map((c) => (
                  <article
                    key={c.id}
                    className="grid grid-cols-1 overflow-hidden rounded-lg border border-ink/14 bg-cream transition-colors hover:border-teal/55 sm:grid-cols-12"
                  >
                    <div className="min-h-[200px] sm:col-span-4">
                      <SafeImage
                        src={c.image}
                        alt={c.shipName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-between p-6 sm:col-span-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge variant="ocean" tone="light">
                            {c.cruiseLine}
                          </Badge>
                          <StarRating rating={c.rating} tone="light" />
                        </div>
                        <h3 className="mt-2 font-serif text-2xl font-medium text-ink">
                          {c.itineraryTitle}
                        </h3>
                        <p className="mt-1 text-xs text-stone">
                          Vessel: <strong className="text-ink">{c.shipName}</strong> ·{' '}
                          {c.durationLabel} · {c.cabinType}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="font-mono uppercase tracking-wider text-teal">
                            Ports:
                          </span>
                          {c.portsOfCall.map((port, idx) => (
                            <span key={port} className="inline-flex items-center gap-1.5 text-ink/85">
                              <span>{port}</span>
                              {idx < c.portsOfCall.length - 1 && (
                                <span className="text-stone">→</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-t border-ink/10 pt-4">
                        <PriceDisplay
                          amountInr={c.priceInr}
                          suffix="/ guest"
                          className="font-mono text-2xl font-semibold text-ink"
                        />
                        <Button
                          onClick={() =>
                            startDemoBooking({
                              type: 'cruises',
                              name: `${c.cruiseLine} — ${c.itineraryTitle}`,
                              price: c.priceInr,
                              route: `${c.fromPort} Roundtrip`,
                              date: dateParam,
                            })
                          }
                        >
                          {meta.ctaLabel}
                        </Button>
                      </div>
                    </div>
                  </article>
                ))
              ))}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Search filters"
        >
          <div className="fixed inset-0 bg-ink/55" onClick={() => setMobileFilterOpen(false)} />
          <div data-lenis-prevent className="relative z-10 h-full w-80 max-w-[90vw] overflow-y-auto border-l border-hairline bg-white p-5 shadow-editorial-lg">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-serif text-lg font-medium text-ink">Refine Results</span>
              <button
                type="button"
                aria-label="Close filter drawer"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-md p-2 text-stone hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterSidebar}
          </div>
        </div>
      )}
    </div>
  );
};
