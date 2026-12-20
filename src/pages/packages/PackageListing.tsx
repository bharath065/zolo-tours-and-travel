import React, { useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Filter, PackageOpen, Search, SlidersHorizontal, X } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { PackageCard } from '@/components/packages/PackageCard';
import { SEO } from '@/components/common/SEO';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Feedback';
import { formatInrExact } from '@/utils/currency';
import type { PackageCategory } from '@/types';

const CATEGORIES: Array<{ id: 'all' | PackageCategory; label: string }> = [
  { id: 'all', label: 'All Categories' },
  { id: 'domestic', label: 'Domestic' },
  { id: 'international', label: 'International' },
  { id: 'honeymoon', label: 'Honeymoon' },
  { id: 'family', label: 'Family' },
  { id: 'educational', label: 'Educational' },
  { id: 'cruise', label: 'Cruise' },
  { id: 'spiritual', label: 'Spiritual' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'corporate', label: 'Corporate' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'europe', label: 'Europe' },
  { id: 'customised', label: 'Customised' },
];

type SortOption = 'popularity' | 'price-asc' | 'price-desc' | 'rating-desc' | 'duration-asc';

export const PackageListing: React.FC = () => {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const packages = useCatalogStore((s) => s.packages);

  const isTrendingRoute = pathname === '/trending';
  const pathCategory = pathname.startsWith('/packages/')
    ? (pathname.replace('/packages/', '') as PackageCategory)
    : null;

  const initialDest = searchParams.get('destination') || '';
  const initialMonth = searchParams.get('month') || '';
  const initialBudget = searchParams.get('budget') || 'any';

  const [categoryFilter, setCategoryFilter] = useState<'all' | PackageCategory>(
    pathCategory && CATEGORIES.some((c) => c.id === pathCategory) ? pathCategory : 'all',
  );
  const [destinationQuery, setDestinationQuery] = useState(initialDest);
  const [maxPrice, setMaxPrice] = useState<number>(220000);
  const [minRating, setMinRating] = useState<number>(0);
  const [maxDuration, setMaxDuration] = useState<number>(15);
  const [trendingOnly, setTrendingOnly] = useState<boolean>(isTrendingRoute);
  const [sortBy, setSortBy] = useState<SortOption>('popularity');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  React.useEffect(() => {
    if (isTrendingRoute) {
      setTrendingOnly(true);
      setCategoryFilter('all');
    } else if (pathCategory && CATEGORIES.some((c) => c.id === pathCategory)) {
      setCategoryFilter(pathCategory);
      setTrendingOnly(false);
    } else if (pathname === '/packages') {
      setCategoryFilter('all');
      setTrendingOnly(false);
    }
  }, [pathname, pathCategory, isTrendingRoute]);

  React.useEffect(() => {
    if (initialBudget === '0-15000') setMaxPrice(15000);
    else if (initialBudget === '15000-30000') setMaxPrice(30000);
    else if (initialBudget === '30000-50000') setMaxPrice(50000);
    else if (initialBudget === '50000-100000') setMaxPrice(100000);
  }, [initialBudget]);

  const filteredPackages = useMemo(() => {
    const list = packages.filter((pkg) => {
      if (categoryFilter !== 'all' && pkg.category !== categoryFilter) return false;
      if (trendingOnly && !pkg.trending) return false;
      if (pkg.priceInr > maxPrice) return false;
      if (pkg.rating < minRating) return false;
      if (pkg.durationDays > maxDuration) return false;
      if (destinationQuery.trim()) {
        const q = destinationQuery.toLowerCase();
        const matches =
          pkg.destination.toLowerCase().includes(q) ||
          pkg.country.toLowerCase().includes(q) ||
          pkg.title.toLowerCase().includes(q) ||
          pkg.tags.some((tag) => tag.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceInr - b.priceInr;
      if (sortBy === 'price-desc') return b.priceInr - a.priceInr;
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'duration-asc') return a.durationDays - b.durationDays;
      return (b.trending ? 1000 : 0) + b.reviewCount - ((a.trending ? 1000 : 0) + a.reviewCount);
    });
  }, [packages, categoryFilter, trendingOnly, maxPrice, minRating, maxDuration, destinationQuery, sortBy]);

  const activeFilterCount = [
    categoryFilter !== 'all',
    destinationQuery.trim() !== '',
    maxPrice < 220000,
    minRating > 0,
    maxDuration < 15,
    trendingOnly,
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setCategoryFilter('all');
    setDestinationQuery('');
    setMaxPrice(220000);
    setMinRating(0);
    setMaxDuration(15);
    setTrendingOnly(false);
    setSearchParams({});
  };

  const activeCategoryLabel =
    isTrendingRoute
      ? 'Trending Holiday Packages'
      : CATEGORIES.find((c) => c.id === categoryFilter)?.label || 'Holiday Packages';

  const FilterPanel = (
    <div className="space-y-6 rounded-lg border border-ink/14 bg-cream p-5">
      <div className="flex items-center justify-between border-b border-ink/10 pb-3">
        <h2 className="flex items-center gap-2 font-serif text-lg font-medium text-ink">
          <Filter className="h-4 w-4 text-brass-dark" aria-hidden="true" /> Filters
          {activeFilterCount > 0 && (
            <span className="rounded-sm bg-terracotta-dark px-1.5 py-0.5 font-mono text-[10px] text-cream tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-medium text-terracotta-dark hover:underline"
          >
            Clear All
          </button>
        )}
      </div>

      <div>
        <label
          htmlFor="pkg-filter-dest"
          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
        >
          Destination / Keyword
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone" />
          <input
            id="pkg-filter-dest"
            type="text"
            value={destinationQuery}
            onChange={(e) => setDestinationQuery(e.target.value)}
            placeholder="Kerala, Bali, Swiss..."
            className="w-full rounded-md border border-ink/16 bg-paper py-2 pl-9 pr-3 text-sm text-ink placeholder:text-stone/70 focus:border-terracotta-dark focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="pkg-filter-cat"
          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
        >
          Category
        </label>
        <select
          id="pkg-filter-cat"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as 'all' | PackageCategory)}
          className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </select>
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
          min={15000}
          max={220000}
          step={5000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          aria-label="Maximum package price"
          className="w-full accent-[#9E5A3E]"
        />
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
            Max Duration
          </span>
          <span className="font-mono font-medium text-ink tabular-nums">{maxDuration} Days</span>
        </div>
        <input
          type="range"
          min={3}
          max={15}
          step={1}
          value={maxDuration}
          onChange={(e) => setMaxDuration(Number(e.target.value))}
          aria-label="Maximum package duration in days"
          className="w-full accent-[#9E5A3E]"
        />
      </div>

      <div>
        <label
          htmlFor="pkg-filter-rating"
          className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
        >
          Minimum Rating
        </label>
        <select
          id="pkg-filter-rating"
          value={minRating}
          onChange={(e) => setMinRating(Number(e.target.value))}
          className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
        >
          <option value={0}>Any Rating</option>
          <option value={4.5}>4.5 ★ &amp; above</option>
          <option value={4.8}>4.8 ★ &amp; above</option>
          <option value={4.9}>4.9 ★ &amp; above</option>
        </select>
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-ink/85">
        <input
          type="checkbox"
          checked={trendingOnly}
          onChange={(e) => setTrendingOnly(e.target.checked)}
          className="h-4 w-4 accent-[#9E5A3E]"
        />
        <span>Trending packages only</span>
      </label>
    </div>
  );

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title={activeCategoryLabel} path={pathname} />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              Curated Holiday Catalogue · Demo
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
              {activeCategoryLabel}
            </h1>
            {initialMonth && (
              <p className="mt-2 text-xs text-stone">
                Search preference preserved: Preferred month —{' '}
                <strong className="text-ink">{initialMonth}</strong>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-md border border-ink/18 bg-cream px-4 py-2.5 text-xs font-medium text-ink lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-brass-dark" />
              <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
            </button>

            <label htmlFor="pkg-sort" className="sr-only">
              Sort packages
            </label>
            <select
              id="pkg-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-md border border-ink/16 bg-cream px-3.5 py-2.5 text-xs font-medium text-ink focus:border-terracotta-dark focus:outline-none"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: High to Low</option>
              <option value="duration-asc">Duration: Shortest First</option>
            </select>
          </div>
        </div>

        {/* Category Navigation Strip */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map((c) => {
            const target = c.id === 'all' ? '/packages' : `/packages/${c.id}`;
            const active = categoryFilter === c.id && !trendingOnly;
            return (
              <Link
                key={c.id}
                to={target}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-ink text-paper'
                    : 'border border-ink/15 bg-cream text-stone hover:border-ink/35 hover:text-ink'
                }`}
              >
                {c.label}
              </Link>
            );
          })}
        </div>

        {/* Active Filter Chips */}
        {activeFilterCount > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-stone">Active:</span>
            {categoryFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 font-medium text-[#7E432C]"
              >
                {categoryFilter} <X className="h-3 w-3" />
              </button>
            )}
            {destinationQuery.trim() && (
              <button
                type="button"
                onClick={() => setDestinationQuery('')}
                className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 font-medium text-[#7E432C]"
              >
                “{destinationQuery}” <X className="h-3 w-3" />
              </button>
            )}
            {maxPrice < 220000 && (
              <button
                type="button"
                onClick={() => setMaxPrice(220000)}
                className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 font-mono font-medium text-[#7E432C] tabular-nums"
              >
                ≤ {formatInrExact(maxPrice)} <X className="h-3 w-3" />
              </button>
            )}
            {minRating > 0 && (
              <button
                type="button"
                onClick={() => setMinRating(0)}
                className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 font-medium text-[#7E432C]"
              >
                {minRating}★+ <X className="h-3 w-3" />
              </button>
            )}
            {trendingOnly && (
              <button
                type="button"
                onClick={() => setTrendingOnly(false)}
                className="inline-flex items-center gap-1 rounded-full bg-terracotta-soft px-3 py-1 font-medium text-[#7E432C]"
              >
                Trending <X className="h-3 w-3" />
              </button>
            )}
          </div>
        )}

        {/* Layout */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="hidden lg:col-span-3 lg:block">{FilterPanel}</aside>

          <div className="lg:col-span-9">
            <p className="mb-4 text-xs text-stone">
              Showing{' '}
              <strong className="font-mono text-ink tabular-nums">{filteredPackages.length}</strong>{' '}
              sample {filteredPackages.length === 1 ? 'package' : 'packages'}
            </p>

            {filteredPackages.length === 0 ? (
              <EmptyState
                icon={<PackageOpen className="h-6 w-6" />}
                title="No packages match these filters"
                description="Adjust your price range, duration, or destination keyword to explore more journeys."
                actionLabel="Clear All Filters"
                onAction={clearAllFilters}
              />
            ) : (
              <div className="space-y-6">
                {filteredPackages.length >= 4 && (
                  <PackageCard pkg={filteredPackages[0]} variant="feature" />
                )}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {(filteredPackages.length >= 4 ? filteredPackages.slice(1) : filteredPackages).map(
                    (pkg) => (
                      <PackageCard key={pkg.id} pkg={pkg} />
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Package filters"
        >
          <div className="fixed inset-0 bg-ink/55" onClick={() => setMobileFiltersOpen(false)} />
          <div data-lenis-prevent className="relative z-10 h-full w-80 max-w-[90vw] overflow-y-auto border-l border-hairline bg-white p-5 shadow-editorial-lg">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-serif text-lg font-medium text-ink">Filter Packages</span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-md p-2 text-stone hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
            <Button className="mt-4 w-full" onClick={() => setMobileFiltersOpen(false)}>
              Apply ({filteredPackages.length} results)
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
