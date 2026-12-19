import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calendar, ChevronDown, MapPin, Users } from 'lucide-react';
import { MOCK_GROUP_DEPARTURES } from '@/services/mock/packages';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PriceDisplay } from '@/components/ui/DisplayUtils';
import { EmptyState, SafeImage } from '@/components/ui/Feedback';
import { formatReadableDate } from '@/utils/storage';

export const GroupTours: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialDest = searchParams.get('destination') || 'All';
  const initialMonth = searchParams.get('month') || 'All';

  const [destFilter, setDestFilter] = useState(initialDest);
  const [monthFilter, setMonthFilter] = useState(initialMonth);
  const [durationFilter, setDurationFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'price-asc' | 'seats'>('date');
  const [expandedId, setExpandedId] = useState<string | null>(MOCK_GROUP_DEPARTURES[0]?.id || null);

  const destinations = ['All', ...Array.from(new Set(MOCK_GROUP_DEPARTURES.map((g) => g.destination)))];

  const months = [
    'All',
    ...Array.from(
      new Set(
        MOCK_GROUP_DEPARTURES.map((g) =>
          new Date(g.departureDate).toLocaleDateString('en-US', { month: 'long' }),
        ),
      ),
    ),
  ];

  const filtered = useMemo(() => {
    const list = MOCK_GROUP_DEPARTURES.filter((g) => {
      if (destFilter !== 'All' && !g.destination.toLowerCase().includes(destFilter.toLowerCase())) {
        return false;
      }
      if (monthFilter !== 'All') {
        const depMonth = new Date(g.departureDate).toLocaleDateString('en-US', { month: 'long' });
        if (depMonth.toLowerCase() !== monthFilter.toLowerCase()) return false;
      }
      if (durationFilter === 'short' && g.days > 6) return false;
      if (durationFilter === 'extended' && g.days <= 6) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
      if (sortBy === 'seats') return b.seatCapacity - b.seatsUsed - (a.seatCapacity - a.seatsUsed);
      return a.departureDate.localeCompare(b.departureDate);
    });
  }, [destFilter, monthFilter, durationFilter, sortBy]);

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Group Tours & Fixed Departures" path="/group-tours" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              Hosted Departure Schedule
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
              Group Tours &amp; Fixed Departures
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone">
              Compare scheduled departures by date, hub, duration, and remaining batch seats. Sample departure dates and seat counts shown below are future-relative demonstration data—not live inventory holds.
            </p>
          </div>
          <Badge variant="amber" tone="light">
            Sample Seat Availability · Demo
          </Badge>
        </div>

        {/* Departure Filter Bar */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-lg border border-ink/14 bg-cream p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="grp-dest"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Destination
            </label>
            <select
              id="grp-dest"
              value={destFilter}
              onChange={(e) => setDestFilter(e.target.value)}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
            >
              {destinations.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="grp-month"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Departure Month
            </label>
            <select
              id="grp-month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
            >
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="grp-dur"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Duration
            </label>
            <select
              id="grp-dur"
              value={durationFilter}
              onChange={(e) => setDurationFilter(e.target.value)}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
            >
              <option value="all">All Durations</option>
              <option value="short">Up to 6 Days</option>
              <option value="extended">7+ Days</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="grp-sort"
              className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
            >
              Sort By
            </label>
            <select
              id="grp-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'price-asc' | 'seats')}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
            >
              <option value="date">Earliest Departure</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="seats">Most Seats Remaining</option>
            </select>
          </div>
        </div>

        {/* Departure Schedule Ledger */}
        {filtered.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="No matching departures"
              description="Reset your destination or month filter to view all sample group departure batches."
              actionLabel="Reset Filters"
              onAction={() => {
                setDestFilter('All');
                setMonthFilter('All');
                setDurationFilter('all');
              }}
            />
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {filtered.map((tour) => {
              const remaining = tour.seatCapacity - tour.seatsUsed;
              const pctUsed = Math.round((tour.seatsUsed / tour.seatCapacity) * 100);
              const isExpanded = expandedId === tour.id;

              return (
                <article
                  key={tour.id}
                  className="overflow-hidden rounded-lg border border-ink/14 bg-cream"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12">
                    <div className="relative min-h-[200px] lg:col-span-3">
                      <SafeImage
                        src={tour.image}
                        alt={tour.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute left-3 top-3">
                        <Badge
                          variant={remaining <= 5 ? 'amber' : 'emerald'}
                          tone="light"
                          className="bg-cream/92 backdrop-blur-sm"
                        >
                          {remaining} left (Demo)
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between p-6 lg:col-span-9">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                            <MapPin className="h-3 w-3 text-terracotta-dark" aria-hidden="true" />
                            {tour.destination} · Hub: {tour.departureCity}
                          </p>
                          <h2 className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">
                            {tour.title}
                          </h2>
                        </div>

                        <div className="text-left sm:text-right">
                          <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                            Sample Fare
                          </span>
                          <PriceDisplay
                            amountInr={tour.priceInr}
                            suffix="/ person"
                            className="font-mono text-2xl font-semibold text-ink"
                          />
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 border-y border-ink/10 py-4 text-xs sm:grid-cols-3">
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                            Departure Date
                          </span>
                          <span className="mt-1 inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
                            <Calendar className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" />
                            {formatReadableDate(tour.departureDate)}
                          </span>
                        </div>
                        <div>
                          <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                            Duration
                          </span>
                          <span className="mt-1 block font-mono font-medium text-ink tabular-nums">
                            {tour.nights} Nights / {tour.days} Days
                          </span>
                        </div>
                        <div>
                          <div className="mb-1 flex justify-between font-mono text-[10px] text-stone tabular-nums">
                            <span>Seats filled ({tour.seatsUsed}/{tour.seatCapacity})</span>
                            <span className="font-medium text-terracotta-dark">{pctUsed}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-paper">
                            <div
                              className="h-full rounded-full bg-forest"
                              style={{ width: `${pctUsed}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          onClick={() => setExpandedId(isExpanded ? null : tour.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:text-terracotta-dark"
                        >
                          <span>{isExpanded ? 'Hide Highlights' : 'Trip Highlights'}</span>
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          />
                        </button>

                        <div className="flex flex-wrap gap-2.5">
                          <Link to={`/packages/${tour.packageSlug}`}>
                            <Button variant="outline" tone="light" size="sm">
                              Package Details
                            </Button>
                          </Link>
                          <Link
                            to={`/enquiry?destination=${encodeURIComponent(
                              tour.destination,
                            )}&package=${encodeURIComponent(tour.title)}`}
                          >
                            <Button size="sm">Enquire for Batch</Button>
                          </Link>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 rounded-md border border-ink/10 bg-paper p-4">
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-brass-dark">
                            Included Batch Highlights
                          </span>
                          <ul className="mt-2.5 grid grid-cols-1 gap-2 text-xs text-ink/85 sm:grid-cols-3">
                            {tour.highlights.map((h) => (
                              <li key={h} className="flex items-center gap-2">
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta-dark" />
                                {h}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
