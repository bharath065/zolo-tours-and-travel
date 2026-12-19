import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ChevronDown,
  Download,
  FileText,
  Mail,
  Search,
  Share2,
  XCircle,
} from 'lucide-react';
import { useBookingsStore } from '@/stores/bookings';
import {
  buildMailtoDocumentHandoff,
  downloadBookingDocument,
  shareBookingDocument,
} from '@/services/pdf/bookingDocuments';
import { SEO } from '@/components/common/SEO';
import { BookingStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Interactive';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'recovery-required', label: 'Recovery Required' },
  { id: 'cancellation-requested', label: 'Cancellation Requested' },
  { id: 'completed', label: 'Completed' },
];

export const MyBookings: React.FC = () => {
  const { bookings, updateStatus } = useBookingsStore();
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [expandedTimelineId, setExpandedTimelineId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (tab !== 'all' && b.status !== tab) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          b.reference.toLowerCase().includes(q) ||
          b.itemTitle.toLowerCase().includes(q) ||
          b.route.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, tab, query]);

  const handleCancelDemo = (id: string, ref: string) => {
    updateStatus(id, 'cancellation-requested', {
      paymentStatus: 'Refund Pending (Demo)',
      supplierStatus: 'Cancellation Requested (Demo)',
    });
    toast.success(`Demo cancellation requested for ${ref} (local state updated).`);
  };

  return (
    <div className="space-y-6">
      <SEO title="My Bookings — Customer Dashboard" path="/dashboard/bookings" noIndex />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            My Bookings
          </h1>
          <p className="text-xs text-obsidian/65">
            Local demonstration records (`saes-demo-bookings`). Download genuine browser-generated PDFs or test status transitions.
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference or package..."
            className="w-64 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm text-obsidian focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      <Tabs tone="light" activeId={tab} onChange={setTab} tabs={STATUS_TABS} />

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-obsidian/10 bg-white p-10 text-center text-sm text-obsidian/65">
            No bookings match this filter.
          </div>
        ) : (
          filtered.map((b) => {
            const isTicketType =
              b.serviceType === 'flights' || b.serviceType === 'trains' || b.serviceType === 'buses';
            const docKind = isTicketType ? 'ticket' : 'voucher';
            const isTimelineOpen = expandedTimelineId === b.id;

            return (
              <div
                key={b.id}
                className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-gold-deep">
                        {b.reference}
                      </span>
                      <BookingStatusBadge status={b.status} />
                    </div>
                    <h2 className="mt-2 font-display text-2xl uppercase text-obsidian">
                      {b.itemTitle}
                    </h2>
                    <p className="text-xs text-obsidian/70">
                      {b.route} • Travel: <strong>{formatReadableDate(b.travelDate)}</strong> •{' '}
                      {b.passengerCount} Traveller(s)
                    </p>
                    {b.selectedSeats && b.selectedSeats.length > 0 && (
                      <p className="mt-1 text-xs text-gold-deep">
                        Seats: {b.selectedSeats.join(', ')} • Boarding: {b.boardingPoint}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="block font-display text-2xl font-bold text-obsidian">
                      {formatInrExact(b.totalPayableInr)}
                    </span>
                    <span className="block text-[11px] text-obsidian/65">
                      Payment: {b.paymentStatus}
                    </span>
                    <span className="block text-[11px] text-obsidian/65">
                      Supplier: {b.supplierName} ({b.supplierStatus})
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-obsidian/10 pt-4">
                  <Button
                    size="sm"
                    icon={<Download className="h-3.5 w-3.5" />}
                    onClick={() => {
                      const f = downloadBookingDocument(b, docKind);
                      toast.success(`Downloaded ${f}`);
                    }}
                  >
                    {isTicketType ? 'Download Ticket PDF' : 'Download Voucher PDF'}
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<FileText className="h-3.5 w-3.5" />}
                    onClick={() => {
                      const f = downloadBookingDocument(b, 'invoice');
                      toast.success(`Downloaded ${f}`);
                    }}
                  >
                    Invoice PDF
                  </Button>

                  <button
                    type="button"
                    onClick={async () => {
                      const outcome = await shareBookingDocument(b, docKind);
                      toast.success(
                        outcome === 'shared'
                          ? 'Shared demo PDF'
                          : 'Web Share unavailable — downloaded PDF instead',
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-obsidian/15 px-3 py-1.5 text-xs font-medium text-obsidian hover:border-gold"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Share
                  </button>

                  <a
                    href={buildMailtoDocumentHandoff(b, docKind)}
                    onClick={() =>
                      toast('Opening email draft — please manually attach the downloaded PDF.', {
                        icon: '✉️',
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-obsidian/15 px-3 py-1.5 text-xs font-medium text-obsidian hover:border-gold"
                  >
                    <Mail className="h-3.5 w-3.5" /> Email Handoff
                  </a>

                  {b.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => handleCancelDemo(b.id, b.reference)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Request Demo Cancellation
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setExpandedTimelineId(isTimelineOpen ? null : b.id)}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-gold-deep hover:underline"
                  >
                    <span>Timeline</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform ${isTimelineOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>

                {isTimelineOpen && (
                  <div className="mt-4 rounded-2xl bg-soft-white p-4 text-xs text-obsidian/80">
                    <ol className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <li>
                        <strong className="block text-obsidian">1. Quote Created</strong>
                        <span>{formatReadableDate(b.createdAt)}</span>
                      </li>
                      <li>
                        <strong className="block text-obsidian">2. Payment Step</strong>
                        <span>{b.paymentStatus}</span>
                      </li>
                      <li>
                        <strong className="block text-obsidian">3. Supplier Desk</strong>
                        <span>{b.supplierStatus}</span>
                      </li>
                      <li>
                        <strong className="block text-obsidian">4. Current State</strong>
                        <span className="uppercase font-semibold">{b.status}</span>
                      </li>
                    </ol>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
