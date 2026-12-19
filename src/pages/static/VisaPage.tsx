import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, FileText, Search } from 'lucide-react';
import { MOCK_VISA_DATA } from '@/services/mock/visaForex';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Accordion, type AccordionItem } from '@/components/ui/Interactive';
import { EmptyState } from '@/components/ui/Feedback';

export const VisaPage: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return MOCK_VISA_DATA;
    return MOCK_VISA_DATA.filter(
      (v) =>
        v.country.toLowerCase().includes(q) ||
        v.region.toLowerCase().includes(q) ||
        v.visaType.toLowerCase().includes(q),
    );
  }, [query]);

  const items: AccordionItem[] = filtered.map((v) => ({
    id: v.id,
    title: (
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-xl" aria-hidden="true">
          {v.flag}
        </span>
        <span className="font-serif text-xl font-medium text-ink sm:text-2xl">{v.country}</span>
        <Badge variant="gold" tone="light">
          {v.region}
        </Badge>
      </div>
    ),
    subtitle: `${v.visaType} · Processing: ${v.processingTime}`,
    content: (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 rounded-md border border-ink/10 bg-paper p-4 text-xs sm:grid-cols-3">
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              Processing Time
            </span>
            <span className="mt-1 block font-medium text-ink">{v.processingTime}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              Typical Validity
            </span>
            <span className="mt-1 block font-medium text-ink">{v.validity}</span>
          </div>
          <div>
            <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
              Sample Fee
            </span>
            <span className="mt-1 block font-mono font-medium text-terracotta-dark tabular-nums">
              {v.feeInr}
            </span>
          </div>
        </div>

        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-brass-dark">
            Illustrative Document Checklist
          </span>
          <ul className="mt-2.5 space-y-2">
            {v.documents.map((doc) => (
              <li key={doc} className="flex items-start gap-2.5 text-xs text-ink/85">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1F4A36]" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="rounded-md border border-ink/10 bg-paper p-3 text-xs text-stone">
          <strong className="text-ink">Advisory Note:</strong> {v.notes}
        </p>

        <div>
          <Link to={`/enquiry?destination=${encodeURIComponent(`${v.country} Visa Assistance`)}`}>
            <Button size="sm">Enquire for {v.country} Visa Support</Button>
          </Link>
        </div>
      </div>
    ),
  }));

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Visa Assistance Directory" path="/visa" />

      <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              Passport Dossier · Sample Directory
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
              Visa Assistance
            </h1>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brass-dark" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country (e.g. Japan, Schengen)..."
              aria-label="Search visa country"
              className="w-72 rounded-md border border-ink/16 bg-cream py-2.5 pl-9 pr-3 text-sm text-ink placeholder:text-stone/75 focus:border-terracotta-dark focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-brass/45 bg-[#F2E9D5] p-4 text-xs leading-relaxed text-[#5F4B26]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6D34]" />
          <span>
            <strong>Illustrative Sample Data Notice:</strong> All 12 visa entries below are frontend sample reference summaries, not an official government visa application portal. Always verify active fees, e-Visa schemes, and embassy rules before booking flights.
          </span>
        </div>

        <div className="mt-8">
          {filtered.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title="No matching countries"
              description="Try another country name or clear the search input."
              actionLabel="Show All 12 Countries"
              onAction={() => setQuery('')}
            />
          ) : (
            <Accordion items={items} allowMultiple defaultOpenIds={[filtered[0]?.id]} theme="light" />
          )}
        </div>
      </div>
    </div>
  );
};
