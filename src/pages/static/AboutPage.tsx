import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Compass,
  Globe,
  Headphones,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/Feedback';

const VALUES = [
  {
    icon: <Compass className="h-5 w-5" />,
    title: 'Personalised Planning',
    desc: 'Every trip begins around your rhythm, dietary preferences, and pace.',
  },
  {
    icon: <Sparkles className="h-5 w-5" />,
    title: 'Curated Quality',
    desc: 'Boutique resorts, heritage stays, and scenic rail experiences vetted for comfort.',
  },
  {
    icon: <Globe className="h-5 w-5" />,
    title: 'Global Reach from India',
    desc: 'Departures planned around Chennai, Bengaluru, Mumbai, Delhi, Kochi, and beyond.',
  },
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    title: 'Transparent Guidance',
    desc: 'Clear itineraries, inclusions, and pre-departure visa & forex checklists.',
  },
  {
    icon: <Headphones className="h-5 w-5" />,
    title: 'Attentive Care',
    desc: 'Dependable assistance designed around family, senior, and corporate travellers.',
  },
  {
    icon: <HeartHandshake className="h-5 w-5" />,
    title: 'Lasting Memories',
    desc: 'Thoughtful local moments that transform sightseeing into lasting stories.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="About Zolo tours & travels" path="/about" />

      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Badge variant="gold" tone="light">
              Brand Story &amp; Vision
            </Badge>
            <h1 className="mt-4 font-serif text-4xl font-medium leading-[1.06] tracking-tight text-ink sm:text-6xl">
              From India to Anywhere in the World.
            </h1>
            <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-ink/82">
              Zolo tours &amp; travels is envisioned as a contemporary Indian editorial travel house—combining thoughtful domestic circuits with well-paced international journeys across Asia, Europe, Oceania, Africa, and the Americas.
            </p>
            <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-stone">
              Verified corporate history, founding date, memberships, and official office details will be added here once supplied by the client.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/enquiry">
                <Button size="lg" icon={<Compass className="h-4 w-4" />}>
                  Plan Your Trip
                </Button>
              </Link>
              <Link to="/destinations">
                <Button variant="outline" tone="light" size="lg">
                  Explore Destinations
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-ink/14">
              <SafeImage
                src="https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1400&q=80"
                alt="Alpine landscape inspiration"
                className="h-[380px] w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Mission & Vision */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-lg border border-ink/14 bg-cream p-8">
            <Award className="h-5 w-5 text-terracotta-dark" />
            <h2 className="mt-4 font-serif text-3xl font-medium text-ink">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">
              To make domestic and international travel effortless, transparent, and personal for Indian travellers—removing planning friction while keeping every stay, transfer, and cultural discovery grounded and well-paced.
            </p>
          </div>
          <div className="rounded-lg border border-ink/14 bg-cream p-8">
            <Globe className="h-5 w-5 text-terracotta-dark" />
            <h2 className="mt-4 font-serif text-3xl font-medium text-ink">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">
              To stand as a calm, reliable bridge connecting Indian explorers, families, honeymooners, and corporate teams with extraordinary landscapes and considered hospitality.
            </p>
          </div>
        </div>

        {/* 6 Pillars */}
        <div className="mt-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
            Core Principles
          </p>
          <h2 className="mt-2 font-serif text-4xl font-medium text-ink">Our Six Pillars</h2>
          <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((v, idx) => (
              <div key={v.title} className="border-t border-ink/14 pt-5">
                <div className="flex items-center justify-between text-terracotta-dark">
                  {v.icon}
                  <span className="font-mono text-[10px] text-stone tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 font-serif text-xl font-medium text-ink">{v.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
