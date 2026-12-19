import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Bus,
  Check,
  Clock,
  Compass,
  Globe,
  Heart,
  Hotel,
  Info,
  MapPin,
  Share2,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { useWishlistStore } from '@/stores/wishlist';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PriceDisplay, StarRating } from '@/components/ui/DisplayUtils';
import { EmptyState, SafeImage } from '@/components/ui/Feedback';
import { ItineraryTimeline } from '@/components/packages/ItineraryTimeline';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';
import { PackageCard } from '@/components/packages/PackageCard';
import { addDaysIso } from '@/utils/storage';

export const PackageDetail: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const packages = useCatalogStore((s) => s.packages);
  const { savedIds, toggle } = useWishlistStore();

  const pkg = packages.find((p) => p.slug === slug);

  if (!pkg) {
    return (
      <div className="bg-paper px-4 pb-20 pt-32 text-ink">
        <SEO title="Package Not Found" noIndex />
        <div className="mx-auto max-w-2xl">
          <EmptyState
            icon={<Compass className="h-6 w-6" />}
            title="Package Not Found"
            description="The requested holiday package could not be located in our current demo catalogue."
            actionLabel="Browse All Packages"
            onAction={() => navigate('/packages')}
          />
        </div>
      </div>
    );
  }

  const isSaved = savedIds.includes(pkg.id);
  const related = packages.filter((p) => p.id !== pkg.id).slice(0, 3);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        toast.success('Package link copied to clipboard.');
        return;
      }
    } catch {
      // fallback below
    }
    toast.success('Share URL ready: ' + url);
  };

  const handleBookNow = () => {
    const params = new URLSearchParams({
      type: 'package',
      name: pkg.title,
      price: String(pkg.priceInr),
      route: `${pkg.destination}, ${pkg.country}`,
      date: addDaysIso(30),
      travellers: '2',
    });
    navigate(`/booking?${params.toString()}`);
  };

  return (
    <div className="bg-paper pb-20 text-ink">
      <SEO
        title={`${pkg.title} — ${pkg.destination}`}
        description={pkg.overview}
        path={`/packages/${pkg.slug}`}
        image={pkg.coverImage}
      />

      {/* Hero Cover */}
      <section className="relative flex min-h-[64svh] items-end overflow-hidden bg-obsidian pt-[68px]">
        <SafeImage
          src={pkg.coverImage}
          alt={`${pkg.title} — ${pkg.destination}`}
          loading="eager"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/50 to-obsidian/35" />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pb-12 sm:px-6 lg:px-10">
          <Link
            to="/packages"
            className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-brass-light hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Packages
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="gold" tone="dark">
              {pkg.category}
            </Badge>
            {pkg.trending && (
              <Badge variant="emerald" tone="dark">
                Trending
              </Badge>
            )}
            <Badge variant="slate" tone="dark">
              <Clock className="h-3 w-3" /> {pkg.durationLabel}
            </Badge>
          </div>

          <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-brass-light">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {pkg.destination} · {pkg.country}
          </p>

          <h1 className="mt-1.5 max-w-4xl font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ivory sm:text-6xl">
            {pkg.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-6">
            <StarRating rating={pkg.rating} reviewCount={pkg.reviewCount} size="md" tone="dark" />
            <div className="flex items-baseline gap-2">
              <span className="text-xs text-ivory/75">Starting from</span>
              <PriceDisplay
                amountInr={pkg.priceInr}
                suffix="/ person"
                showIllustrativeNote
                className="font-mono text-2xl font-semibold text-brass-light"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={handleBookNow}>
              Book Demo Package
            </Button>
            <a href="#package-enquiry">
              <Button variant="outline" tone="dark" size="lg">
                Enquire Now
              </Button>
            </a>
            <button
              type="button"
              onClick={() => {
                const added = toggle(pkg.id);
                toast.success(added ? 'Saved to wishlist' : 'Removed from wishlist');
              }}
              aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-3 text-xs font-medium transition-colors ${
                isSaved
                  ? 'border-terracotta-dark bg-terracotta-dark text-cream'
                  : 'border-ivory/35 bg-obsidian/45 text-ivory hover:border-ivory'
              }`}
            >
              <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share package link"
              className="inline-flex items-center gap-2 rounded-md border border-ivory/35 bg-obsidian/45 px-4 py-3 text-xs font-medium text-ivory transition-colors hover:border-ivory"
            >
              <Share2 className="h-4 w-4" />
              <span>Share</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-10">
        {/* Quick Facts Bar */}
        <dl className="grid grid-cols-2 gap-6 rounded-lg border border-ink/14 bg-cream p-6 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              <Hotel className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" /> Stay
            </dt>
            <dd className="mt-1.5 text-xs font-medium text-ink">{pkg.accommodation}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              <Bus className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" /> Transport
            </dt>
            <dd className="mt-1.5 text-xs font-medium text-ink">{pkg.transportation}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              <Users className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" /> Group Size
            </dt>
            <dd className="mt-1.5 text-xs font-medium text-ink tabular-nums">
              {pkg.groupSizeMin} – {pkg.groupSizeMax} travellers
            </dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              <Globe className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" /> Languages
            </dt>
            <dd className="mt-1.5 text-xs font-medium text-ink">{pkg.languages.join(', ')}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              <MapPin className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" /> Departures
            </dt>
            <dd className="mt-1.5 text-xs font-medium text-ink">{pkg.departureCities.join(', ')}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              <Clock className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" /> Duration
            </dt>
            <dd className="mt-1.5 text-xs font-medium text-ink tabular-nums">{pkg.durationLabel}</dd>
          </div>
        </dl>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Content */}
          <div className="space-y-12 lg:col-span-7">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Overview
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-ink">Journey Experience</h2>
              <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-ink/82">
                {pkg.overview}
              </p>
            </div>

            {pkg.gallery.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {pkg.gallery.slice(0, 3).map((imgUrl, idx) => (
                  <div
                    key={`${imgUrl}-${idx}`}
                    className="aspect-[4/3] overflow-hidden rounded-lg border border-ink/12 bg-cream"
                  >
                    <SafeImage
                      src={imgUrl}
                      alt={`${pkg.title} gallery view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Highlights
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-ink">
                What Makes This Trip Special
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {pkg.highlights.map((hl) => (
                  <div
                    key={hl}
                    className="flex items-start gap-2.5 rounded-lg border border-ink/12 bg-cream p-4 text-sm text-ink"
                  >
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brass-dark" aria-hidden="true" />
                    <span>{hl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Day-by-Day Plan
              </p>
              <h3 className="mb-4 mt-2 font-serif text-2xl font-medium text-ink">
                Sample Itinerary
              </h3>
              <ItineraryTimeline days={pkg.itinerary} />
            </div>

            {/* Inclusions & Exclusions */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-lg border border-[#263E36]/20 bg-[#E6EFEA] p-6">
                <h3 className="font-serif text-xl font-medium text-[#1F4A36]">Inclusions</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink/85">
                  {pkg.inclusions.map((inc) => (
                    <li key={inc} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1F4A36]" />
                      <span>{inc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[#8F2D2D]/20 bg-[#F4E7E6] p-6">
                <h3 className="font-serif text-xl font-medium text-[#7D2B2B]">Exclusions</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-ink/85">
                  {pkg.exclusions.map((exc) => (
                    <li key={exc} className="flex items-start gap-2">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7D2B2B]" />
                      <span>{exc}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Notes */}
            <div className="rounded-lg border border-ink/12 bg-cream p-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-brass-dark">
                <Info className="h-3.5 w-3.5" aria-hidden="true" /> Travel Information &amp; Notes
              </div>
              <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-stone">
                {pkg.importantNotes.map((n) => (
                  <li key={n}>• {n}</li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                {pkg.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-sm border border-ink/12 bg-paper px-2.5 py-1 font-mono text-[10px] text-stone"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Enquiry Panel */}
          <div id="package-enquiry" className="lg:col-span-5">
            <div className="sticky top-24">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                Customise or Enquire
              </p>
              <h3 className="mb-4 mt-1 font-serif text-3xl font-medium text-ink">
                Plan This Trip With Zolo
              </h3>
              <EnquiryForm defaultDestination={pkg.destination} defaultPackage={pkg.title} />
            </div>
          </div>
        </div>

        {/* Related Packages */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-ink/12 pt-14">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
              More Curated Journeys
            </p>
            <h2 className="mb-8 mt-1 font-serif text-3xl font-medium text-ink">
              Related Packages
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <PackageCard key={item.id} pkg={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
