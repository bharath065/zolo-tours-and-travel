import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, FileText } from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';

interface PolicySection {
  id: string;
  heading: string;
  paragraphs: string[];
}

const PRIVACY_SECTIONS: PolicySection[] = [
  {
    id: 'overview',
    heading: '1. Overview & Demo Data Handling',
    paragraphs: [
      'This Privacy Policy template outlines how Zolo tours & travels intends to handle traveller contact, passport, and itinerary preferences once connected to production backend services.',
      'In this current frontend demonstration, entered booking records, wishlists, and enquiries are stored exclusively in browser local storage and are not transmitted to external servers.',
    ],
  },
  {
    id: 'collection',
    heading: '2. Information Categories',
    paragraphs: [
      'Booking workflows collect sample traveller names, ages, contact phone/email, and optional passport identifiers solely to demonstrate ticket/voucher generation.',
      'Please avoid entering sensitive real identity or payment credentials into this frontend demonstration environment.',
    ],
  },
  {
    id: 'rights',
    heading: '3. Local Reset & Data Control',
    paragraphs: [
      'You may clear all locally persisted demonstration state at any time via browser storage controls or the Admin Settings reset utility.',
    ],
  },
];

const TERMS_SECTIONS: PolicySection[] = [
  {
    id: 'scope',
    heading: '1. Platform Demonstration Scope',
    paragraphs: [
      'All routes, pricing breakdowns, airline/hotel schedules, and PDF tickets displayed in this frontend prototype are illustrative examples pending live supplier API and legal sign-off.',
    ],
  },
  {
    id: 'pricing',
    heading: '2. Illustrative Pricing & Currency',
    paragraphs: [
      'Displayed currency conversions (INR, USD, EUR, GBP, AED, SGD) and forex buy/sell quotes use fixed demonstration multipliers and do not constitute binding foreign exchange or travel offers.',
    ],
  },
  {
    id: 'documents',
    heading: '3. Passports, Visas & Compliance',
    paragraphs: [
      'Travellers remain responsible for verifying official embassy visa rules, passport validity (commonly 6+ months), and health advisories prior to international departure.',
    ],
  },
];

const CANCELLATION_SECTIONS: PolicySection[] = [
  {
    id: 'schedule',
    heading: '1. Sample Time-Based Cancellation Bands (Template)',
    paragraphs: [
      '• At least 30 days before departure: 5–10% sample administration charge.',
      '• 15–29 days before departure: 25% sample package charge.',
      '• 7–14 days before departure: 50% sample package charge.',
      '• Less than 7 days before departure: 75% sample package charge.',
      '• Departure day or no-show: 100% sample package charge.',
    ],
  },
  {
    id: 'refunds',
    heading: '2. Sample Refund Timeline',
    paragraphs: [
      'Approved refunds in this template policy are illustrated as 7–10 business days, subject to actual airline, hotel, and cruise supplier refund settlements.',
    ],
  },
  {
    id: 'legal-notice',
    heading: '3. Approval Requirement',
    paragraphs: [
      'All percentages and timelines above are editable placeholder policy figures requiring formal legal and business approval prior to live customer transactions.',
    ],
  },
];

export const PolicyPage: React.FC = () => {
  const { pathname } = useLocation();

  const config =
    pathname === '/terms'
      ? {
          title: 'Terms & Conditions (Template)',
          badge: 'Legal Template',
          sections: TERMS_SECTIONS,
        }
      : pathname === '/cancellation-policy'
        ? {
            title: 'Cancellation & Refund Policy (Template)',
            badge: 'Editable Policy Placeholder',
            sections: CANCELLATION_SECTIONS,
          }
        : {
            title: 'Privacy Policy (Template)',
            badge: 'Privacy Template',
            sections: PRIVACY_SECTIONS,
          };

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title={config.title} path={pathname} />

      <div className="mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-10">
        <div className="border-b border-ink/12 pb-8">
          <Badge variant="amber" tone="light">
            {config.badge}
          </Badge>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
            {config.title}
          </h1>
          <p className="mt-2 font-mono text-xs text-stone">
            Template Updated On: December 2026 · Subject to Business &amp; Legal Review
          </p>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-lg border border-brass/45 bg-[#F2E9D5] p-4 text-xs text-[#5F4B26]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#8F6D34]" />
          <span>
            This page presents editable placeholder policy language for frontend demonstration only and does not represent approved contractual terms or legal advice.
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-lg border border-ink/14 bg-cream p-6">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-brass-dark">
                <FileText className="h-3.5 w-3.5" /> Contents
              </div>
              <ul className="mt-4 space-y-2.5 text-sm">
                {config.sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="text-stone transition-colors hover:text-terracotta-dark"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2 border-t border-ink/10 pt-4 text-xs font-medium">
                <Link to="/privacy-policy" className="block text-terracotta-dark hover:underline">
                  Privacy Policy →
                </Link>
                <Link to="/terms" className="block text-terracotta-dark hover:underline">
                  Terms &amp; Conditions →
                </Link>
                <Link
                  to="/cancellation-policy"
                  className="block text-terracotta-dark hover:underline"
                >
                  Cancellation Policy →
                </Link>
              </div>
            </div>
          </aside>

          <div className="space-y-6 lg:col-span-8">
            {config.sections.map((sec) => (
              <section
                id={sec.id}
                key={sec.id}
                className="rounded-lg border border-ink/14 bg-cream p-7"
              >
                <h2 className="font-serif text-2xl font-medium text-ink">{sec.heading}</h2>
                <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink/82">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
