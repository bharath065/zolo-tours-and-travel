import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Anchor,
  ArrowLeftRight,
  Building2,
  Bus,
  Compass,
  Package,
  Plane,
  Search,
  Train,
  Users,
} from 'lucide-react';
import type { SearchServiceType } from '@/types';
import { addDaysIso } from '@/utils/storage';
import { LocationAutocomplete } from './LocationAutocomplete';
import { DatePicker } from './DatePicker';
import { Button } from '@/components/ui/Button';

const MONTHS = [
  'Any Month',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const BUDGETS = [
  { value: 'any', label: 'Any Budget' },
  { value: '0-15000', label: 'Under ₹15,000' },
  { value: '15000-30000', label: '₹15,000 – ₹30,000' },
  { value: '30000-50000', label: '₹30,000 – ₹50,000' },
  { value: '50000-100000', label: '₹50,000 – ₹1,00,000' },
  { value: '100000+', label: 'Above ₹1,00,000' },
];

export const SearchConsole: React.FC<{ initialTab?: SearchServiceType }> = ({
  initialTab = 'flights',
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<SearchServiceType>(initialTab);

  // Transport fields (Flights, Trains, Buses)
  const [fromCity, setFromCity] = useState('Chennai');
  const [toCity, setToCity] = useState('Dubai');
  const [departureDate, setDepartureDate] = useState(addDaysIso(14));
  const [travellers, setTravellers] = useState('2');

  // Hotel fields
  const [hotelDest, setHotelDest] = useState('Kerala');
  const [checkIn, setCheckIn] = useState(addDaysIso(14));
  const [checkOut, setCheckOut] = useState(addDaysIso(18));
  const [rooms, setRooms] = useState('1');
  const [guests, setGuests] = useState('2');

  // Packages, Cruises, Group Tours
  const [pkgDest, setPkgDest] = useState('');
  const [prefMonth, setPrefMonth] = useState('Any Month');
  const [budgetRange, setBudgetRange] = useState('any');
  const [pkgTravellers, setPkgTravellers] = useState('2');

  const tabs: Array<{ id: SearchServiceType; label: string; icon: React.ReactNode }> = [
    { id: 'flights', label: t('search.tabs.flights'), icon: <Plane className="h-3.5 w-3.5" /> },
    { id: 'hotels', label: t('search.tabs.hotels'), icon: <Building2 className="h-3.5 w-3.5" /> },
    { id: 'packages', label: t('search.tabs.packages'), icon: <Package className="h-3.5 w-3.5" /> },
    { id: 'trains', label: t('search.tabs.trains'), icon: <Train className="h-3.5 w-3.5" /> },
    { id: 'buses', label: t('search.tabs.buses'), icon: <Bus className="h-3.5 w-3.5" /> },
    { id: 'cruises', label: t('search.tabs.cruises'), icon: <Anchor className="h-3.5 w-3.5" /> },
    { id: 'group-tours', label: t('search.tabs.groupTours'), icon: <Compass className="h-3.5 w-3.5" /> },
  ];

  const handleSwap = () => {
    setFromCity(toCity);
    setToCity(fromCity);
  };

  const handleCheckInChange = (iso: string) => {
    setCheckIn(iso);
    if (iso && checkOut && checkOut < iso) {
      const next = new Date(iso);
      next.setDate(next.getDate() + 2);
      setCheckOut(next.toISOString().split('T')[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'flights' || activeTab === 'trains' || activeTab === 'buses') {
      const params = new URLSearchParams();
      params.set('type', activeTab);
      if (fromCity.trim()) params.set('from', fromCity.trim());
      if (toCity.trim()) params.set('to', toCity.trim());
      if (departureDate) params.set('date', departureDate);
      params.set('travellers', travellers);
      navigate(`/search?${params.toString()}`);
      return;
    }

    if (activeTab === 'hotels') {
      const params = new URLSearchParams();
      params.set('type', 'hotels');
      if (hotelDest.trim()) params.set('destination', hotelDest.trim());
      if (checkIn) params.set('checkIn', checkIn);
      if (checkOut) params.set('checkOut', checkOut);
      params.set('rooms', rooms);
      params.set('guests', guests);
      navigate(`/search?${params.toString()}`);
      return;
    }

    if (activeTab === 'packages') {
      const params = new URLSearchParams();
      if (pkgDest.trim()) params.set('destination', pkgDest.trim());
      if (prefMonth !== 'Any Month') params.set('month', prefMonth);
      if (budgetRange !== 'any') params.set('budget', budgetRange);
      params.set('travellers', pkgTravellers);
      navigate(`/packages?${params.toString()}`);
      return;
    }

    if (activeTab === 'group-tours') {
      const params = new URLSearchParams();
      if (pkgDest.trim()) params.set('destination', pkgDest.trim());
      if (prefMonth !== 'Any Month') params.set('month', prefMonth);
      if (budgetRange !== 'any') params.set('budget', budgetRange);
      params.set('travellers', pkgTravellers);
      navigate(`/group-tours?${params.toString()}`);
      return;
    }

    if (activeTab === 'cruises') {
      const params = new URLSearchParams();
      params.set('type', 'cruises');
      if (pkgDest.trim()) params.set('destination', pkgDest.trim());
      if (prefMonth !== 'Any Month') params.set('month', prefMonth);
      if (budgetRange !== 'any') params.set('budget', budgetRange);
      params.set('travellers', pkgTravellers);
      navigate(`/search?${params.toString()}`);
    }
  };

  return (
    <div className="rounded-xl border border-hairline bg-white p-4 text-ink shadow-editorial-lg sm:p-6">
      {/* Service Tabs */}
      <div
        role="tablist"
        aria-label="Travel service search tabs"
        className="flex items-center gap-1 overflow-x-auto border-b border-hairline pb-3 no-scrollbar"
      >
        {tabs.map((tab) => {
          const active = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-medium tracking-[0.02em] transition-colors ${
                active
                  ? 'bg-ink text-white shadow-sm'
                  : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="mt-5">
        {(activeTab === 'flights' || activeTab === 'trains' || activeTab === 'buses') && (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12 md:items-end">
            <div className="md:col-span-3">
              <LocationAutocomplete
                label={t('search.from')}
                value={fromCity}
                onChange={setFromCity}
                placeholder="Departure city"
              />
            </div>

            <div className="flex justify-center md:col-span-1 md:pb-0.5">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap origin and destination"
                className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/16 bg-paper text-ink transition-colors hover:border-terracotta-dark hover:text-terracotta-dark"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div className="md:col-span-3">
              <LocationAutocomplete
                label={t('search.to')}
                value={toCity}
                onChange={setToCity}
                placeholder="Arrival city"
              />
            </div>

            <div className="md:col-span-2">
              <DatePicker
                label={t('search.departureDate')}
                value={departureDate}
                onChange={setDepartureDate}
              />
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="search-travellers"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
              >
                {t('search.travellers')}
              </label>
              <select
                id="search-travellers"
                value={travellers}
                onChange={(e) => setTravellers(e.target.value)}
                className="w-full rounded-md border border-ink/16 bg-paper/55 px-2.5 py-2.5 text-sm font-medium text-ink tabular-nums focus:border-terracotta-dark focus:bg-cream focus:outline-none"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4+</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" size="md" className="w-full py-[11px]" icon={<Search className="h-4 w-4" />}>
                Search
              </Button>
            </div>
          </div>
        )}

        {activeTab === 'hotels' && (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <LocationAutocomplete
                label={t('search.destination')}
                value={hotelDest}
                onChange={setHotelDest}
                placeholder="City or resort area"
              />
            </div>

            <div className="md:col-span-2">
              <DatePicker
                label={t('search.checkIn')}
                value={checkIn}
                onChange={handleCheckInChange}
              />
            </div>

            <div className="md:col-span-2">
              <DatePicker
                label={t('search.checkOut')}
                value={checkOut}
                onChange={setCheckOut}
                minDate={checkIn || undefined}
              />
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="hotel-rooms"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
              >
                {t('search.rooms')}
              </label>
              <select
                id="hotel-rooms"
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="w-full rounded-md border border-ink/16 bg-paper/55 px-2.5 py-2.5 text-sm font-medium text-ink tabular-nums focus:border-terracotta-dark focus:bg-cream focus:outline-none"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
              </select>
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="hotel-guests"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
              >
                {t('search.guests')}
              </label>
              <select
                id="hotel-guests"
                value={guests}
                onChange={(e) => setGuests(e.target.value)}
                className="w-full rounded-md border border-ink/16 bg-paper/55 px-2.5 py-2.5 text-sm font-medium text-ink tabular-nums focus:border-terracotta-dark focus:bg-cream focus:outline-none"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="6">6+</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" size="md" className="w-full py-[11px]" icon={<Search className="h-4 w-4" />}>
                Search
              </Button>
            </div>
          </div>
        )}

        {(activeTab === 'packages' || activeTab === 'cruises' || activeTab === 'group-tours') && (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <LocationAutocomplete
                label={t('search.destination')}
                value={pkgDest}
                onChange={setPkgDest}
                placeholder={
                  activeTab === 'cruises'
                    ? 'Port or sea region (e.g. Singapore, Mumbai)'
                    : 'Where would you like to go?'
                }
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="pkg-month"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
              >
                {t('search.preferredMonth')}
              </label>
              <select
                id="pkg-month"
                value={prefMonth}
                onChange={(e) => setPrefMonth(e.target.value)}
                className="w-full rounded-md border border-ink/16 bg-paper/55 px-3 py-2.5 text-sm font-medium text-ink focus:border-terracotta-dark focus:bg-cream focus:outline-none"
              >
                {MONTHS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="pkg-budget"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
              >
                {t('search.budgetRange')}
              </label>
              <select
                id="pkg-budget"
                value={budgetRange}
                onChange={(e) => setBudgetRange(e.target.value)}
                className="w-full rounded-md border border-ink/16 bg-paper/55 px-3 py-2.5 text-sm font-medium text-ink focus:border-terracotta-dark focus:bg-cream focus:outline-none"
              >
                {BUDGETS.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <label
                htmlFor="pkg-travellers"
                className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
              >
                <Users className="mr-1 inline h-3 w-3" aria-hidden="true" />
                Pax
              </label>
              <select
                id="pkg-travellers"
                value={pkgTravellers}
                onChange={(e) => setPkgTravellers(e.target.value)}
                className="w-full rounded-md border border-ink/16 bg-paper/55 px-2.5 py-2.5 text-sm font-medium text-ink tabular-nums focus:border-terracotta-dark focus:bg-cream focus:outline-none"
              >
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="4">4</option>
                <option value="6">6+</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" size="md" className="w-full py-[11px]" icon={<Search className="h-4 w-4" />}>
                Explore
              </Button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
