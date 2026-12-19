import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Download, Eye, Search } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { B2BBookingSample } from '@/services/mock/portalData';
import { SEO } from '@/components/common/SEO';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';
import { Tabs } from '@/components/ui/Interactive';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

const STATUS_FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'Confirmed', label: 'Confirmed' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Completed', label: 'Completed' },
  { id: 'Cancelled', label: 'Cancelled' },
];

export const B2BBookings: React.FC = () => {
  const b2bBookings = useCatalogStore((s) => s.b2bBookings);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<B2BBookingSample | null>(null);

  const filtered = useMemo(() => {
    return b2bBookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          b.customer.toLowerCase().includes(q) ||
          b.reference.toLowerCase().includes(q) ||
          b.packageName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [b2bBookings, statusFilter, query]);

  const handleExportCsv = () => {
    const header = ['Reference', 'Customer', 'Package', 'Passengers', 'Amount (INR)', 'Commission (INR)', 'Status', 'Travel Date'];
    const rows = filtered.map((b) => [
      b.reference,
      `"${b.customer}"`,
      `"${b.packageName}"`,
      b.passengers,
      b.amountInr,
      b.commissionInr,
      b.status,
      b.travelDate,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'saes-b2b-bookings-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} B2B demo booking rows to CSV.`);
  };

  return (
    <div className="space-y-6">
      <SEO title="B2B Agent Bookings" path="/b2b/bookings" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Partner Bookings
          </h1>
          <p className="text-xs text-obsidian/65">Search, filter, inspect details, or export filtered CSV records.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Customer, ref or package..."
              className="w-60 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <Button size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={handleExportCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      <Tabs tone="light" activeId={statusFilter} onChange={setStatusFilter} tabs={STATUS_FILTERS} />

      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
                <th className="px-5 py-3.5">Ref</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Package</th>
                <th className="px-5 py-3.5">Pax</th>
                <th className="px-5 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-right">Commission</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Travel Date</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-soft-white/60">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-gold-deep">
                    {b.reference}
                  </td>
                  <td className="px-5 py-3.5 font-medium">{b.customer}</td>
                  <td className="px-5 py-3.5 text-obsidian/80">{b.packageName}</td>
                  <td className="px-5 py-3.5">{b.passengers}</td>
                  <td className="px-5 py-3.5 text-right font-mono">{formatInrExact(b.amountInr)}</td>
                  <td className="px-5 py-3.5 text-right font-mono text-emerald-700">
                    {formatInrExact(b.commissionInr)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="rounded-full bg-obsidian/5 px-2.5 py-0.5 text-xs font-medium">
                      {b.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs">{formatReadableDate(b.travelDate)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(b)}
                      aria-label={`View details for ${b.reference}`}
                      className="inline-flex items-center gap-1 rounded-full border border-obsidian/15 px-3 py-1 text-xs hover:border-gold"
                    >
                      <Eye className="h-3.5 w-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Booking ${selected?.reference || ''}`}>
        {selected && (
          <div className="space-y-3 text-sm">
            <p><strong>Customer:</strong> {selected.customer}</p>
            <p><strong>Package:</strong> {selected.packageName}</p>
            <p><strong>Passengers:</strong> {selected.passengers}</p>
            <p><strong>Travel Date:</strong> {formatReadableDate(selected.travelDate)}</p>
            <p><strong>Gross Amount (Sample):</strong> {formatInrExact(selected.amountInr)}</p>
            <p><strong>Partner Commission (Sample):</strong> {formatInrExact(selected.commissionInr)}</p>
            <p><strong>Status:</strong> {selected.status}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
