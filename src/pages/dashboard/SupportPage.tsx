import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, Mail, MessageCircle, Phone } from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Accordion } from '@/components/ui/Interactive';

const QUICK_FAQS = [
  {
    id: 'sup-1',
    title: 'How do I download my ticket or voucher PDF?',
    content: 'Open My Bookings in the sidebar and click Download Ticket PDF, Voucher PDF, or Invoice PDF.',
  },
  {
    id: 'sup-2',
    title: 'Why does a booking show "Recovery Required"?',
    content:
      'This sample status illustrates a payment-verified order awaiting manual supplier reconciliation in the Admin Booking Recovery Queue.',
  },
  {
    id: 'sup-3',
    title: 'Can I modify dates after submitting a trip enquiry?',
    content: 'Yes—visit the Enquiry page or Contact page to submit updated travel preferences.',
  },
];

export const SupportPage: React.FC = () => {
  return (
    <div className="max-w-4xl space-y-6">
      <SEO title="Support — Customer Dashboard" path="/dashboard/support" noIndex />

      <div>
        <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
          Traveller Support
        </h1>
        <p className="text-xs text-obsidian/65">
          Company contact channels below are marked placeholders pending final live support lines.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            icon: <Phone className="h-5 w-5" />,
            title: 'Phone Desk (Placeholder)',
            value: '+91 44 XXXX XXXX',
            note: 'Mon–Sat, 9:30 AM–6:30 PM IST',
          },
          {
            icon: <Mail className="h-5 w-5" />,
            title: 'Email Support (Placeholder)',
            value: 'Pending verified email address',
            note: 'Use Contact Form for demo messages',
          },
          {
            icon: <MessageCircle className="h-5 w-5" />,
            title: 'WhatsApp Care (Placeholder)',
            value: '+91 98XXX XXXXX',
            note: 'Pending official business verification',
          },
        ].map((card) => (
          <div key={card.title} className="rounded-2xl border border-obsidian/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-gold-deep">
              {card.icon}
              <Badge variant="amber" tone="light">Placeholder</Badge>
            </div>
            <h2 className="mt-3 font-display text-lg uppercase text-obsidian">{card.title}</h2>
            <p className="mt-1 font-mono text-xs font-semibold text-obsidian">{card.value}</p>
            <p className="mt-1 text-[11px] text-obsidian/60">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl uppercase text-obsidian">
            <HelpCircle className="h-5 w-5 text-gold-deep" /> Quick Support FAQs
          </h2>
          <Link to="/faq" className="text-xs font-medium text-gold-deep hover:underline">
            All 12 FAQs →
          </Link>
        </div>
        <Accordion items={QUICK_FAQS} theme="light" defaultOpenIds={['sup-1']} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/contact">
          <Button>Open Contact Form</Button>
        </Link>
        <Link to="/enquiry">
          <Button variant="outline" className="border-obsidian/25 text-obsidian hover:bg-obsidian hover:text-ivory">
            Submit New Trip Enquiry
          </Button>
        </Link>
      </div>
    </div>
  );
};
