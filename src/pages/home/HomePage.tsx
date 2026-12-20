import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Headphones,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import { HeroSlideshow } from '@/components/atmosphere/HeroSlideshow';
import { SearchConsole } from '@/components/search/SearchConsole';
import { InteractiveGlobe } from '@/components/globe/InteractiveGlobe';
import { PackageCard } from '@/components/packages/PackageCard';
import { AnimatedSection } from '@/components/common/AnimatedSection';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PriceDisplay, StarRating } from '@/components/ui/DisplayUtils';
import { SafeImage } from '@/components/ui/Feedback';
import { MOCK_DESTINATIONS } from '@/services/mock/destinations';
import { MOCK_GROUP_DEPARTURES } from '@/services/mock/packages';
import { SAMPLE_TESTIMONIALS } from '@/services/mock/portalData';
import { useCatalogStore } from '@/stores/catalog';
import { formatReadableDate } from '@/utils/storage';

const PACKAGE_CATEGORIES = [
  { label: 'Domestic', slug: 'domestic', desc: 'Across India' },
  { label: 'International', slug: 'international', desc: 'Global circuits' },
  { label: 'Honeymoon', slug: 'honeymoon', desc: 'Private villas & escapes' },
  { label: 'Family', slug: 'family', desc: 'All-ages comfort' },
  { label: 'Educational', slug: 'educational', desc: 'Study & heritage tours' },
  { label: 'Cruise', slug: 'cruise', desc: 'Ocean & coastal voyages' },
  { label: 'Spiritual', slug: 'spiritual', desc: 'Sacred circuits' },
  { label: 'Luxury', slug: 'luxury', desc: 'Five-star stays' },
  { label: 'Corporate', slug: 'corporate', desc: 'MICE & offsites' },
  { label: 'Wedding', slug: 'wedding', desc: 'Destination celebrations' },
  { label: 'Europe', slug: 'europe', desc: 'Alps, rail & capitals' },
  { label: 'Customised', slug: 'customised', desc: 'Tailor-made routes' },
];

const EXPERIENCE_THEMES = [
  { title: 'Mountain Adventures', to: '/packages/domestic', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80', span: 'lg:col-span-6 lg:row-span-2' },
  { title: 'Beach Escapes', to: '/packages/luxury', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-3' },
  { title: 'Cultural Journeys', to: '/packages/domestic', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-3' },
  { title: 'Wildlife Safaris', to: '/packages/international', image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-3' },
  { title: 'Desert Expeditions', to: '/packages/family', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-3' },
  { title: 'Luxury Retreats', to: '/packages/luxury', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-4' },
  { title: 'Romantic Getaways', to: '/packages/honeymoon', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-4' },
  { title: 'Adventure Activities', to: '/packages/customised', image: 'https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=800&q=80', span: 'lg:col-span-4' },
];

const WHY_ZOLO_PILLARS = [
  {
    icon: <Compass className="h-5 w-5" />,
    title: 'Personalised Travel Planning',
    desc: 'Itineraries paced around your family, honeymoon, or team schedule rather than rigid group checklists.',
  },
  {
    icon: <Sparkles className="h-5 w-5" />,
    title: 'Carefully Curated Packages',
    desc: 'Thoughtfully paired stays, local transfers, and sightseeing designed to leave room to breathe.',
  },
  {
    icon: <Globe className="h-5 w-5" />,
    title: 'Domestic & International Tours',
    desc: 'From Kerala backwaters and Ladakh passes to Swiss rail loops, Singapore, and Japanese autumn routes.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Expert Travel Assistance',
    desc: 'Practical guidance across visa dossiers, illustrative forex planning, insurance options, and airport transfers.',
  },
  {
    icon: <Headphones className="h-5 w-5" />,
    title: 'Dedicated Customer Support',
    desc: 'Clear communication from initial quote shaping through departure reminders and return.',
  },
  {
    icon: <HeartHandshake className="h-5 w-5" />,
    title: 'Memorable Travel Experiences',
    desc: 'Cultural immersions, coastal stays, and unhurried days structured around how you actually travel.',
  },
];

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const packages = useCatalogStore((s) => s.packages);
  const offers = useCatalogStore((s) => s.offers);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);

  const featuredDestinations = MOCK_DESTINATIONS.filter((d) => d.featured).slice(0, 6);
  const trendingPackages = packages.filter((p) => p.trending).slice(0, 5);
  const featuredGroup = MOCK_GROUP_DEPARTURES[0];
  const activeOffer = offers.find((o) => o.active) || offers[0];
  const currentTestimonial = SAMPLE_TESTIMONIALS[testimonialIdx];

  useLayoutEffect(() => {
    const root = pageRef.current;
    if (!root || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Gentle scroll-linked parallax on photographic CTA backdrop
      gsap.utils.toArray<HTMLElement>('[data-gsap-parallax]').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
            },
          },
        );
      });

      // Restrained stagger reveals for card groups (independent from AnimatedSection headers)
      gsap.utils.toArray<HTMLElement>('[data-gsap-stagger]').forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-gsap-item]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.62,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 86%',
              once: true,
            },
          },
        );
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="bg-paper text-ink">
      <SEO title="Zolo tours & travels — Curated Journeys from India to the World" path="/" />

      {/* 1. Full-Bleed Editorial Hero Slideshow */}
      <HeroSlideshow />

      {/* 2. Prominent Multi-Service Search Console */}
      <section
        aria-label="Travel search"
        className="relative z-30 mx-auto -mt-10 max-w-[1380px] px-4 sm:px-6 lg:px-10"
      >
        <SearchConsole />
      </section>

      {/* 3. Featured Destinations — Asymmetric Editorial Atlas */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <AnimatedSection>
          <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
                01 · Curated Atlas
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                {t('sections.discoverWorld')}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone sm:text-base">
                {t('sections.discoverSubtitle')}
              </p>
            </div>
            <Link to="/destinations" className="shrink-0">
              <Button variant="outline" tone="light" icon={<ArrowRight className="h-4 w-4" />} iconPosition="right">
                Explore All Destinations
              </Button>
            </Link>
          </div>
        </AnimatedSection>

        <div data-gsap-stagger className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-12">
          {featuredDestinations.map((dest, idx) => {
            const isLead = idx === 0 || idx === 3;
            return (
              <Link
                key={dest.id}
                data-gsap-item
                to={`/destinations/${dest.slug}`}
                className={`group card-hover-lift relative overflow-hidden rounded-xl border border-hairline bg-obsidian shadow-editorial ${
                  isLead
                    ? 'h-[340px] md:col-span-6 lg:h-[420px]'
                    : 'h-[300px] md:col-span-3 lg:h-[420px]'
                }`}
              >
                <SafeImage
                  src={dest.heroImage}
                  alt={`${dest.name}, ${dest.country}`}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out-editorial group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/88 via-obsidian/22 to-transparent" />
                <div className="absolute left-4 top-4">
                  <Badge variant="slate" tone="dark" className="bg-obsidian/65 backdrop-blur-sm">
                    {dest.isDomestic ? 'India' : dest.continent}
                  </Badge>
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-brass-light">
                    {dest.country}
                  </p>
                  <h3 className="mt-1 font-serif text-2xl font-medium tracking-tight text-ivory transition-colors group-hover:text-brass-light sm:text-3xl">
                    {dest.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ivory/80">
                    {dest.tagline}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-ivory/15 pt-3 text-[11px] text-ivory/80">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3 w-3 text-brass-light" aria-hidden="true" />
                      {dest.bestTime}
                    </span>
                    <span className="font-mono tabular-nums text-brass-light">
                      {dest.packageCount} tours →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. Signature Interactive Earth Globe Portal (Crisp Light Surface Band) */}
      <section className="border-y border-hairline bg-surface py-20 text-ink lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <AnimatedSection>
            <div className="mb-10 flex flex-col justify-between gap-4 border-b border-hairline pb-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold-deep">
                  02 · Earth Route Explorer
                </p>
                <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                  {t('sections.worldYours')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {t('sections.worldSubtitle')}
                </p>
              </div>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-stone">
                Select any location to rotate Earth
              </p>
            </div>
          </AnimatedSection>

          <InteractiveGlobe />
        </div>
      </section>

      {/* 5. Trending Packages — Feature Split + Editorial Grid */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-24">
        <AnimatedSection>
          <div className="flex flex-col justify-between gap-4 border-b border-ink/12 pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
                03 · Sample Itineraries
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                {t('sections.trendingPackages')}
              </h2>
            </div>
            <Link to="/trending">
              <Button variant="outline" tone="light" icon={<ArrowRight className="h-4 w-4" />} iconPosition="right">
                View All Trending
              </Button>
            </Link>
          </div>
        </AnimatedSection>

        {trendingPackages.length > 0 && (
          <div className="mt-10 space-y-6">
            <PackageCard pkg={trendingPackages[0]} variant="feature" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {trendingPackages.slice(1, 5).map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 6. Package Categories Index (All 12 routes, crisp typographic index) */}
      <section className="border-y border-hairline bg-surface py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold-deep">
                04 · Browse by Collection
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                Twelve ways to travel
              </h2>
            </div>
            <Link
              to="/packages"
              className="text-xs font-mono uppercase tracking-[0.12em] text-terracotta-dark hover:underline"
            >
              View full catalogue →
            </Link>
          </div>

          <div
            data-gsap-stagger
            className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline bg-hairline shadow-editorial sm:grid-cols-3 lg:grid-cols-6"
          >
            {PACKAGE_CATEGORIES.map((cat, idx) => (
              <Link
                key={cat.slug}
                data-gsap-item
                to={`/packages/${cat.slug}`}
                className="group flex flex-col justify-between bg-white p-5 transition-colors hover:bg-surface"
              >
                <div className="flex items-start justify-between">
                  <span className="font-mono text-[10px] text-stone tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-stone/60 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-terracotta-dark" />
                </div>
                <div className="mt-6">
                  <h3 className="font-serif text-lg font-medium text-ink transition-colors group-hover:text-terracotta-dark">
                    {cat.label}
                  </h3>
                  <p className="mt-1 text-xs text-stone">{cat.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Group Tour Feature */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10">
        <div className="overflow-hidden rounded-xl border border-hairline bg-white shadow-editorial">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[280px] lg:col-span-6">
              <SafeImage
                src={featuredGroup.image}
                alt={featuredGroup.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-11 lg:col-span-6">
              <Badge variant="gold" tone="light" className="w-fit">
                Fixed Departure · Sample Schedule
              </Badge>
              <h2 className="mt-4 font-serif text-3xl font-medium leading-tight tracking-tight text-ink sm:text-4xl">
                {featuredGroup.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone">
                Hosted small-group departures designed for travellers who prefer shared logistics, pre-arranged stays, and a fixed calendar.
              </p>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-ink/12 py-4 text-xs sm:grid-cols-3">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                    Demo Departure
                  </dt>
                  <dd className="mt-1 font-medium text-ink tabular-nums">
                    {formatReadableDate(featuredGroup.departureDate)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                    Departure Hub
                  </dt>
                  <dd className="mt-1 font-medium text-ink">{featuredGroup.departureCity}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                    Duration
                  </dt>
                  <dd className="mt-1 font-mono font-medium text-terracotta-dark tabular-nums">
                    {featuredGroup.nights}N / {featuredGroup.days}D
                  </dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                    Indicative Fare
                  </span>
                  <PriceDisplay
                    amountInr={featuredGroup.priceInr}
                    suffix="/ person"
                    className="font-mono text-2xl font-semibold text-ink"
                  />
                </div>
                <Link to="/group-tours">
                  <Button size="lg" variant="ink" icon={<Users className="h-4 w-4" />}>
                    View Group Departures
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Travel Experiences Bento */}
      <section className="mx-auto max-w-[1440px] px-4 pb-20 sm:px-6 lg:px-10">
        <AnimatedSection>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
            05 · Mood &amp; Terrain
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {t('sections.travelBeyond')}
          </h2>
        </AnimatedSection>

        <div data-gsap-stagger className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {EXPERIENCE_THEMES.map((exp, idx) => (
            <Link
              key={exp.title}
              data-gsap-item
              to={exp.to}
              className={`group card-hover-lift relative overflow-hidden rounded-xl border border-hairline bg-obsidian shadow-editorial ${
                idx === 0 ? 'min-h-[320px] lg:min-h-[420px]' : 'min-h-[200px]'
              } ${exp.span}`}
            >
              <SafeImage
                src={exp.image}
                alt={exp.title}
                className="h-full w-full object-cover transition-transform duration-500 ease-out-editorial group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-obsidian/22 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <span className="mb-2 block h-[1px] w-6 bg-brass-light transition-all duration-200 group-hover:w-10" />
                  <h3 className="font-serif text-xl font-medium text-ivory sm:text-2xl">
                    {exp.title}
                  </h3>
                </div>
                <ArrowRight className="h-4 w-4 text-ivory/80 transition-transform duration-150 group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. Why Choose Zolo — Editorial 6 Pillars (no invented counters) */}
      <section className="border-y border-hairline bg-surface py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-hairline pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-gold-deep">
                06 · Zolo Standard
              </p>
              <h2 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                {t('sections.whySaes')}
              </h2>
            </div>
            <div className="flex flex-wrap gap-8 text-xs">
              <div>
                <span className="block font-mono text-2xl font-medium text-ink tabular-nums">
                  {MOCK_DESTINATIONS.length}
                </span>
                <span className="text-stone">Atlas destinations (sample)</span>
              </div>
              <div>
                <span className="block font-mono text-2xl font-medium text-ink tabular-nums">
                  {packages.length}
                </span>
                <span className="text-stone">Curated itineraries (demo)</span>
              </div>
            </div>
          </div>

          <div data-gsap-stagger className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_ZOLO_PILLARS.map((card, idx) => (
              <div key={card.title} data-gsap-item className="border-t border-hairline pt-5">
                <div className="flex items-center justify-between text-gold-deep">
                  {card.icon}
                  <span className="font-mono text-[10px] text-stone tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-xl font-medium text-ink">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Sample Testimonials & Offers Teaser */}
      <section className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-xl border border-hairline bg-white p-7 shadow-editorial sm:p-9 lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
                  Sample Traveller Feedback (Demo Data)
                </p>
                <h2 className="mt-1 font-serif text-2xl font-medium text-ink sm:text-3xl">
                  Notes from sample journeys
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() =>
                    setTestimonialIdx(
                      (i) => (i - 1 + SAMPLE_TESTIMONIALS.length) % SAMPLE_TESTIMONIALS.length,
                    )
                  }
                  className="rounded-md border border-ink/18 p-2 text-ink transition-colors hover:border-ink hover:bg-paper"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => setTestimonialIdx((i) => (i + 1) % SAMPLE_TESTIMONIALS.length)}
                  className="rounded-md border border-ink/18 p-2 text-ink transition-colors hover:border-ink hover:bg-paper"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-7">
              <StarRating rating={currentTestimonial.rating} size="md" tone="light" />
              <blockquote className="mt-4 font-serif text-xl leading-relaxed text-ink sm:text-2xl">
                “{currentTestimonial.quote}”
              </blockquote>
              <div className="mt-6 flex items-center gap-3.5 border-t border-ink/10 pt-5">
                <SafeImage
                  src={currentTestimonial.avatar}
                  alt={currentTestimonial.name}
                  className="h-11 w-11 rounded-full border border-ink/15 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-ink">{currentTestimonial.name}</p>
                  <p className="flex items-center gap-1 text-xs text-stone">
                    <MapPin className="h-3 w-3 text-terracotta-dark" aria-hidden="true" />
                    {currentTestimonial.destination} · Illustrative sample entry
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-gold/45 border-t-[3px] border-t-gold bg-surface p-7 text-ink shadow-editorial sm:p-9 lg:col-span-5">
            <div>
              <Badge variant="gold" tone="light">
                <Tag className="h-3 w-3" /> Sample Campaign
              </Badge>
              <h3 className="mt-4 font-serif text-3xl font-medium tracking-tight text-ink">
                {activeOffer?.title || 'Seasonal Travel Privileges'}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                {activeOffer?.description}
              </p>

              {activeOffer && (
                <div className="mt-6 rounded-lg border border-gold/40 bg-white p-4 shadow-sm">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                    Demo Promo Code
                  </span>
                  <div className="mt-1.5 flex items-baseline justify-between gap-3">
                    <span className="font-mono text-xl font-semibold tracking-widest text-gold-deep">
                      {activeOffer.code}
                    </span>
                    <span className="text-xs font-medium text-emerald-700">
                      {activeOffer.discountLabel}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-stone tabular-nums">
                    Valid until {formatReadableDate(activeOffer.validUntil)} (sample demo data)
                  </p>
                </div>
              )}
            </div>

            <div className="mt-7">
              <Link to="/offers">
                <Button className="w-full" icon={<Award className="h-4 w-4" />}>
                  Explore Offers &amp; Demo Coupon Check
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Final Editorial CTA */}
      <section className="relative overflow-hidden border-t border-hairline bg-obsidian py-24 text-ivory lg:py-28">
        <SafeImage
          data-gsap-parallax
          src="https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1920&q=80"
          alt="Mountain horizon at twilight"
          className="absolute inset-0 h-full w-full object-cover opacity-40 will-change-transform"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/65" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-light">
              Zolo tours &amp; travels
            </p>
            <h2 className="mt-3 font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ivory sm:text-6xl">
              {t('sections.nextAdventure')}
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ivory/82">
              {t('sections.nextAdventureSub')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/enquiry">
                <Button size="lg" icon={<Compass className="h-4 w-4" />}>
                  {t('sections.planHoliday')}
                </Button>
              </Link>
              <Link to="/destinations">
                <Button
                  variant="outline"
                  tone="dark"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" />}
                  iconPosition="right"
                >
                  {t('sections.exploreDestinations')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
