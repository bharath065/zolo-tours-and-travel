import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  Globe2,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import { MOCK_DESTINATIONS } from '@/services/mock/destinations';
import type { Continent, Destination } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState, SafeImage } from '@/components/ui/Feedback';
import { Tabs } from '@/components/ui/Interactive';
import { useCatalogStore } from '@/stores/catalog';

const REGIONS: Array<'All' | Continent> = [
  'All',
  'Asia',
  'Europe',
  'Middle East',
  'Africa',
  'North America',
  'South America',
  'Oceania',
];

const DestinationDetailView: React.FC<{ dest: Destination }> = ({ dest }) => {
  const packages = useCatalogStore((s) => s.packages);
  const matchingPackages = packages.filter(
    (p) =>
      p.destinationSlug === dest.slug ||
      p.destination.toLowerCase().includes(dest.name.toLowerCase()),
  );
  const matchingCount = matchingPackages.length;

  return (
    <div className="bg-paper text-ink">
      <SEO
        title={`${dest.name}, ${dest.country} — Destination Guide`}
        description={dest.description}
        path={`/destinations/${dest.slug}`}
        image={dest.heroImage}
      />

      {/* Editorial Destination Hero */}
      <section className="relative flex min-h-[64svh] items-end overflow-hidden bg-obsidian pt-[68px]">
        <SafeImage
          src={dest.heroImage}
          alt={`${dest.name}, ${dest.country}`}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/45 to-obsidian/35" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-10">
          <Link
            to="/destinations"
            className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-brass-light hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Destinations
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold" tone="dark">
              {dest.continent}
            </Badge>
            <Badge variant="slate" tone="dark">
              {dest.isDomestic ? 'Domestic India' : 'International'}
            </Badge>
          </div>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-brass-light">
            {dest.region} · {dest.country}
          </p>
          <h1 className="mt-1.5 font-serif text-5xl font-medium tracking-tight text-ivory sm:text-7xl">
            {dest.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
            {dest.tagline}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link to={`/enquiry?destination=${encodeURIComponent(dest.name)}`}>
              <Button size="lg" icon={<Compass className="h-4 w-4" />}>
                Plan a Trip to {dest.name}
              </Button>
            </Link>
            <Link to={`/packages?destination=${encodeURIComponent(dest.name)}`}>
              <Button
                variant="outline"
                tone="dark"
                size="lg"
                icon={<ArrowRight className="h-4 w-4" />}
                iconPosition="right"
              >
                Browse Packages ({matchingCount || dest.packageCount})
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <div className="border-b border-ink/12 pb-10">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Destination Overview
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-ink">
                About {dest.name}
              </h2>
              <p className="mt-4 max-w-[68ch] text-base leading-relaxed text-ink/82">
                {dest.description}
              </p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Highlights
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-ink">Popular Places</h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {dest.popularPlaces.map((place) => (
                  <span
                    key={place}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink/14 bg-cream px-4 py-2 text-sm text-ink"
                  >
                    <MapPin className="h-3.5 w-3.5 text-terracotta-dark" aria-hidden="true" />
                    {place}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                On the Ground
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-ink">Things To Do</h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {dest.thingsToDo.map((activity) => (
                  <div
                    key={activity}
                    className="flex items-start gap-3 rounded-lg border border-ink/12 bg-cream p-4"
                  >
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" aria-hidden="true" />
                    <span className="text-sm leading-relaxed text-ink/85">{activity}</span>
                  </div>
                ))}
              </div>
            </div>

            {matchingPackages.length > 0 && (
              <div className="border-t border-ink/12 pt-10">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                  Sample Itineraries
                </p>
                <h3 className="mt-2 font-serif text-2xl font-medium text-ink">
                  Journeys featuring {dest.name}
                </h3>
                <div className="mt-5 divide-y divide-ink/12 rounded-lg border border-ink/12 bg-cream">
                  {matchingPackages.map((pkg) => (
                    <Link
                      key={pkg.id}
                      to={`/packages/${pkg.slug}`}
                      className="flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:bg-paper"
                    >
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                          {pkg.durationLabel} · {pkg.category}
                        </p>
                        <h4 className="mt-1 font-serif text-xl font-medium text-ink">
                          {pkg.title}
                        </h4>
                      </div>
                      <span className="text-xs font-medium text-terracotta-dark">
                        View itinerary →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Dossier Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-lg border border-ink/14 bg-cream p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Traveller Essentials
              </p>
              <h3 className="mt-1 font-serif text-2xl font-medium text-ink">Quick Facts</h3>

              <dl className="mt-5 divide-y divide-ink/10 text-sm">
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone">Country / Region</dt>
                  <dd className="text-right font-medium text-ink">{dest.country}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone">Best Travel Time</dt>
                  <dd className="text-right font-medium text-terracotta-dark">{dest.bestTime}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone">Local Currency</dt>
                  <dd className="text-right font-medium text-ink">{dest.currency}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone">Languages</dt>
                  <dd className="text-right font-medium text-ink">{dest.language}</dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone">Time Zone</dt>
                  <dd className="text-right font-mono text-xs font-medium text-ink tabular-nums">
                    {dest.timezone}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 py-3">
                  <dt className="text-stone">Sample Packages</dt>
                  <dd className="text-right font-mono font-medium text-ink tabular-nums">
                    {matchingCount || dest.packageCount} listed
                  </dd>
                </div>
              </dl>

              <div className="mt-6 space-y-2.5">
                <Link
                  to={`/enquiry?destination=${encodeURIComponent(dest.name)}`}
                  className="block"
                >
                  <Button className="w-full">Request Custom Quote (Demo)</Button>
                </Link>
                {!dest.isDomestic && (
                  <Link to="/visa" className="block">
                    <Button variant="outline" tone="light" className="w-full">
                      Check Visa Guidance
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export const DestinationIndex: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState<'all' | 'domestic' | 'international'>('all');

  const decodedSlug = slug ? decodeURIComponent(slug) : '';

  const matchedRegion = REGIONS.find(
    (r) => r !== 'All' && r.toLowerCase() === decodedSlug.toLowerCase(),
  );

  const matchedDestination = !matchedRegion
    ? MOCK_DESTINATIONS.find((d) => d.slug.toLowerCase() === decodedSlug.toLowerCase())
    : undefined;

  const [selectedRegion, setSelectedRegion] = useState<'All' | Continent>(
    matchedRegion || 'All',
  );

  const activeRegion = matchedRegion || selectedRegion;

  const filteredDestinations = useMemo(() => {
    return MOCK_DESTINATIONS.filter((dest) => {
      if (activeRegion !== 'All' && dest.continent !== activeRegion) return false;
      if (scopeFilter === 'domestic' && !dest.isDomestic) return false;
      if (scopeFilter === 'international' && dest.isDomestic) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          dest.name.toLowerCase().includes(q) ||
          dest.country.toLowerCase().includes(q) ||
          dest.tagline.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [activeRegion, scopeFilter, searchQuery]);

  if (matchedDestination) {
    return <DestinationDetailView dest={matchedDestination} />;
  }

  const invalidSlugProvided = Boolean(decodedSlug && !matchedRegion && !matchedDestination);
  const spotlightDest = filteredDestinations[0];

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO
        title={activeRegion === 'All' ? 'Destinations Atlas' : `${activeRegion} Destinations`}
        path={decodedSlug ? `/destinations/${decodedSlug}` : '/destinations'}
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {invalidSlugProvided && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-brass/50 bg-[#F2E9D5] p-4 text-sm text-[#5F4B26]">
            <span>
              We couldn’t locate a destination named <strong>“{decodedSlug}”</strong>. Showing the full atlas instead.
            </span>
            <Button size="sm" variant="outline" tone="light" onClick={() => navigate('/destinations')}>
              Clear Route
            </Button>
          </div>
        )}

        {/* Editorial Atlas Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              Zolo Destination Atlas
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
              Explore Destinations
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">
              Browse domestic Indian regions and international escapes across seven continents, filtered by geography and travel scope.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brass-dark" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destination or country..."
                aria-label="Search destinations"
                className="w-64 rounded-md border border-ink/16 bg-cream py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-stone/75 focus:border-terracotta-dark focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter domestic or international"
              value={scopeFilter}
              onChange={(e) =>
                setScopeFilter(e.target.value as 'all' | 'domestic' | 'international')
              }
              className="rounded-md border border-ink/16 bg-cream px-3.5 py-2.5 text-xs font-medium text-ink focus:border-terracotta-dark focus:outline-none"
            >
              <option value="all">All Regions</option>
              <option value="domestic">India (Domestic)</option>
              <option value="international">International</option>
            </select>
          </div>
        </div>

        {/* Continent Tabs */}
        <div className="mt-6">
          <Tabs
            tone="light"
            activeId={activeRegion}
            onChange={(id) => {
              setSelectedRegion(id as 'All' | Continent);
              if (decodedSlug) navigate('/destinations');
            }}
            tabs={REGIONS.map((r) => ({
              id: r,
              label: r,
              count:
                r === 'All'
                  ? MOCK_DESTINATIONS.length
                  : MOCK_DESTINATIONS.filter((d) => d.continent === r).length,
            }))}
          />
        </div>

        {/* Regional Spotlight Banner */}
        {spotlightDest && (
          <Link
            to={`/destinations/${spotlightDest.slug}`}
            className="group mt-8 grid grid-cols-1 overflow-hidden rounded-lg border border-ink/14 bg-cream lg:grid-cols-12"
          >
            <div className="relative min-h-[260px] overflow-hidden lg:col-span-7">
              <SafeImage
                src={spotlightDest.heroImage}
                alt={`${spotlightDest.name}, ${spotlightDest.country}`}
                className="h-full w-full object-cover transition-transform duration-700 ease-out-editorial group-hover:scale-[1.03]"
              />
              <div className="absolute bottom-4 left-4 rounded-sm bg-obsidian/78 px-3 py-1 font-mono text-[10px] text-ivory tabular-nums backdrop-blur-sm">
                {spotlightDest.coordinates[0].toFixed(2)}° · {spotlightDest.coordinates[1].toFixed(2)}°
              </div>
            </div>
            <div className="flex flex-col justify-between p-7 lg:col-span-5 lg:p-9">
              <div>
                <Badge variant="gold" tone="light">
                  Regional Spotlight · {spotlightDest.continent}
                </Badge>
                <h2 className="mt-4 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                  {spotlightDest.name}
                </h2>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-stone">
                  {spotlightDest.region} · {spotlightDest.country}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-ink/80">
                  {spotlightDest.description}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-4 text-xs">
                <span className="text-stone">Best season: {spotlightDest.bestTime}</span>
                <span className="font-medium text-terracotta-dark group-hover:underline">
                  Read guide →
                </span>
              </div>
            </div>
          </Link>
        )}

        {/* Destinations Atlas Grid */}
        {filteredDestinations.length === 0 ? (
          <div className="mt-12">
            <EmptyState
              icon={<Globe2 className="h-6 w-6" />}
              title="No matching destinations"
              description="Try clearing your search filter or switching to another continent."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setScopeFilter('all');
                setSelectedRegion('All');
              }}
            />
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDestinations.slice(1).map((dest) => (
              <Link
                key={dest.id}
                to={`/destinations/${dest.slug}`}
                className="group flex flex-col overflow-hidden rounded-lg border border-ink/12 bg-cream transition-[border-color,box-shadow] duration-200 hover:border-ink/30 hover:shadow-editorial"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <SafeImage
                    src={dest.heroImage}
                    alt={`${dest.name}, ${dest.country}`}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out-editorial group-hover:scale-[1.04]"
                  />
                  <div className="absolute left-3.5 top-3.5">
                    <Badge variant="slate" tone="light" className="bg-cream/92 backdrop-blur-sm">
                      {dest.isDomestic ? 'India' : dest.continent}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                      {dest.country}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-medium text-ink transition-colors group-hover:text-terracotta-dark">
                      {dest.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-stone">{dest.tagline}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-3.5 text-xs text-stone">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" />
                      {dest.bestTime}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-medium text-terracotta-dark tabular-nums">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {dest.packageCount} tours →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
