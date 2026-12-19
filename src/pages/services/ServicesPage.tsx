import React from 'react';
import { Link } from 'react-router-dom';
import {
  Anchor,
  ArrowRight,
  Building2,
  Bus,
  Compass,
  CreditCard,
  FileCheck2,
  Plane,
  ShieldCheck,
  Train,
} from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const SERVICES = [
  {
    id: 'flights',
    icon: <Plane className="h-5 w-5" />,
    title: 'Flights',
    desc: 'Domestic and international flight itineraries connecting Indian hubs to Asia, Europe, the Middle East, and Americas.',
    benefits: [
      'Multi-carrier fare comparisons (Demo)',
      'Baggage & meal preference guidance',
      'Group air-block coordination',
    ],
    ctaLabel: 'Search Demo Flights',
    to: '/search?type=flights',
  },
  {
    id: 'hotels',
    icon: <Building2 className="h-5 w-5" />,
    title: 'Hotels & Resorts',
    desc: 'Handpicked 4-star, 5-star, heritage palace properties, and private overwater or pool villas worldwide.',
    benefits: [
      'Refundable & non-refundable demo policy choices',
      'Honeymoon & family room pairing',
      'Breakfast & transfer inclusions',
    ],
    ctaLabel: 'Search Demo Hotels',
    to: '/search?type=hotels',
  },
  {
    id: 'cruises',
    icon: <Anchor className="h-5 w-5" />,
    title: 'Cruises',
    desc: 'Ocean voyages from Mumbai, Singapore, and Dubai across Lakshadweep, Penang, Phuket, and the Arabian Gulf.',
    benefits: [
      'Balcony & ocean-view staterooms',
      'Full-board onboard dining & shows',
      'Pre/post-cruise hotel stays',
    ],
    ctaLabel: 'Explore Demo Cruises',
    to: '/search?type=cruises',
  },
  {
    id: 'trains',
    icon: <Train className="h-5 w-5" />,
    title: 'Train Bookings',
    desc: 'Assisted Indian rail itineraries (Vande Bharat, Shatabdi, Rajdhani) and international panoramic rail passes.',
    benefits: [
      'Point-to-point sample train schedules',
      'Swiss Travel Pass & JR Pass advisory',
      'Station transfer coordination',
    ],
    ctaLabel: 'Search Demo Trains',
    to: '/search?type=trains',
  },
  {
    id: 'buses',
    icon: <Bus className="h-5 w-5" />,
    title: 'Bus Bookings',
    desc: 'Overnight multi-axle Volvo and Mercedes sleeper routes across major South and West Indian corridors.',
    benefits: [
      'Interactive demo seat map selection',
      'Choice of city boarding points',
      'Curated operator recommendations',
    ],
    ctaLabel: 'Search Demo Buses',
    to: '/search?type=buses',
  },
  {
    id: 'visa',
    icon: <FileCheck2 className="h-5 w-5" />,
    title: 'Visa Assistance',
    desc: 'Document checklists, appointment planning guidance, and embassy timeline insights for 12+ popular countries.',
    benefits: [
      'Country-by-country sample checklists',
      'Schengen, UK, Japan & Singapore guidance',
      'Cover letter & itinerary support',
    ],
    ctaLabel: 'View Visa Directory',
    to: '/visa',
  },
  {
    id: 'forex',
    icon: <CreditCard className="h-5 w-5" />,
    title: 'Forex & Currency',
    desc: 'Foreign currency notes, multi-currency travel cards, and outward wire transfer guidance with illustrative rates.',
    benefits: [
      'Interactive 12-currency demo converter',
      'Multi-currency travel card overview',
      'Pre-departure cash planning',
    ],
    ctaLabel: 'Open Forex Calculator',
    to: '/forex',
  },
  {
    id: 'insurance',
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Travel Insurance',
    desc: 'Comprehensive trip medical, Schengen-compliant €30,000 coverage, baggage protection, and senior plans.',
    benefits: [
      'Mandatory Schengen medical advisory',
      'Trip delay & baggage support guidance',
      'Custom quote via enquiry desk',
    ],
    ctaLabel: 'Enquire About Coverage',
    to: '/enquiry?destination=Travel+Insurance',
  },
];

export const ServicesPage: React.FC = () => {
  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Travel Services Directory" path="/services" />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              End-to-End Travel Desk
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
              Travel Services
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone">
              Flights, stays, rail, coaches, cruises, visa dossiers, illustrative forex, and insurance coordination in one place. Service listings below represent frontend demo capabilities, not live third-party provider integrations.
            </p>
          </div>
          <Link to="/enquiry">
            <Button size="lg" icon={<Compass className="h-4 w-4" />}>
              Plan Your Trip
            </Button>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((svc, idx) => (
            <div
              id={svc.id}
              key={svc.id}
              className="flex flex-col justify-between rounded-lg border border-ink/14 bg-cream p-6 transition-colors hover:border-ink/35"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/12 bg-paper text-terracotta-dark">
                    {svc.icon}
                  </div>
                  <Badge variant="slate" tone="light">
                    {String(idx + 1).padStart(2, '0')} · Demo
                  </Badge>
                </div>

                <h2 className="mt-5 font-serif text-2xl font-medium text-ink">{svc.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone">{svc.desc}</p>

                <ul className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-xs text-ink/80">
                  {svc.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brass-dark" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <Link to={svc.to} className="block">
                  <Button
                    variant="outline"
                    tone="light"
                    className="w-full"
                    icon={<ArrowRight className="h-4 w-4" />}
                    iconPosition="right"
                  >
                    {svc.ctaLabel}
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
