import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Headphones, ShieldCheck } from 'lucide-react';
import { EnquiryForm } from '@/components/enquiry/EnquiryForm';
import { SEO } from '@/components/common/SEO';

export const EnquiryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const destination = searchParams.get('destination') || '';
  const pkg = searchParams.get('package') || '';

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Plan Your Trip — Enquiry" path="/enquiry" />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              Tailor-Made Trip Brief
            </p>
            <h1 className="font-serif text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Plan Your Journey With Zolo tours &amp; travels
            </h1>
            <p className="text-sm leading-relaxed text-stone sm:text-base">
              Share your destination wishes, preferred travel window, dietary or accessibility needs, and comfort level. In this frontend demonstration, your submission creates a local enquiry reference viewable inside the Admin Enquiries console.
            </p>

            <div className="divide-y divide-ink/12 border-y border-ink/12">
              {[
                {
                  icon: <Compass className="h-4 w-4" />,
                  title: 'Tailored Pacing',
                  desc: 'Honeymoons, multi-generational family circuits, cruises, or corporate retreats.',
                },
                {
                  icon: <ShieldCheck className="h-4 w-4" />,
                  title: 'Clear Breakdown',
                  desc: 'Inclusions, visa checklists, and illustrative forex guidance in one brief.',
                },
                {
                  icon: <Headphones className="h-4 w-4" />,
                  title: 'Dedicated Planning Desk',
                  desc: 'Coordinated around your departure city, timing, and accessibility preferences.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-4 py-4">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-ink/12 bg-cream text-terracotta-dark">
                    {item.icon}
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-medium text-ink">{item.title}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-stone">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm defaultDestination={destination} defaultPackage={pkg} />
          </div>
        </div>
      </div>
    </div>
  );
};
