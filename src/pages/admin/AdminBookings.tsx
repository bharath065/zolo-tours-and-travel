import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle2, Download, Eye, RefreshCw, Search } from 'lucide-react';
import { useBookingsStore } from '@/stores/bookings';
import type { BookingRecord, BookingStatus } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge, BookingStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

const ALL_STATUSES: BookingStatus[] = [
  'pending-quote',
  'awaiting-payment',
  'payment-verified',
  'booking-processing',
  'confirmed',
  'completed',
  'cancelled',
  'cancellation-requested',
  'refund-pending',
  'payment-failed',
  'supplier-failed',
  'recovery-required',
];

export const AdminBookings: React.FC = () => {
  const { bookings, updateStatus } = useBookingsStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | BookingStatus>('all');
  const [selected, setSelected] = useState<BookingRecord | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          b.reference.toLowerCase().includes(q) ||
          (b.customerName || '').toLowerCase().includes(q) ||
          b.itemTitle.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, statusFilter, query]);

  const recoveryQueue = bookings.filter((b) => b.status === 'recovery-required');

  const handleExportCsv = () => {
    const header = ['Reference', 'Customer', 'Email', 'Package', 'Pax', 'Total (INR)', 'Channel', 'Status', 'Date'];
    const rows = filtered.map((b) => [
      b.reference,
      `"${b.customerName || b.travellers[0]?.fullName || ''}"`,
      b.customerEmail || b.travellers[0]?.email || '',
      `"${b.itemTitle}"`,
      b.passengerCount,
      b.totalPayableInr,
      b.channel || 'Website',
      b.status,
      b.createdAt,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'saes-admin-bookings-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filtered.length} booking rows to CSV.`);
  };

  const handleReconcile = (b: BookingRecord) => {
    updateStatus(b.id, 'confirmed', {
      supplierStatus: 'Reconciled Locally (Demo)',
      recoveryReason: undefined,
    });
    toast.success(`Demo reconciliation applied for ${b.reference} (local state updated — no supplier API called).`);
  };

  return (
    <div className="space-y-8">
      <SEO title="Admin Booking Management" path="/admin/bookings" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Booking Management
          </h1>
          <p className="text-xs text-obsidian/65">
            Synced with Customer Bookings (`saes-demo-bookings`). Status edits update both Admin and Customer portals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search booking ID or customer..."
              className="w-60 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <select
            aria-label="Filter booking status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | BookingStatus)}
            className="rounded-full border border-obsidian/15 bg-white px-3.5 py-2 text-xs"
          >
            <option value="all">All Statuses</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <Button size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={handleExportCsv}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Supplier Recovery Queue */}
      <div className="rounded-3xl border border-amber-300 bg-amber-50/70 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-2xl uppercase text-amber-950">
            <AlertTriangle className="h-5 w-5 text-amber-600" /> Supplier Recovery Queue ({recoveryQueue.length})
          </h2>
          <Badge variant="amber" tone="light">Demo Reconciliation Workflow</Badge>
        </div>

        {recoveryQueue.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> All local recovery items have been reconciled!
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {recoveryQueue.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-white p-4 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-gold-deep">{item.reference}</span>
                  <p className="mt-1 font-medium text-obsidian">
                    {item.recoveryReason || 'Payment verified (Demo) — supplier confirmation pending'}
                  </p>
                  <p className="mt-0.5 text-obsidian/65">
                    Payment: {item.paymentStatus} • Supplier: {item.supplierStatus} • Owner:{' '}
                    {item.recoveryOwner || 'Ops Desk'} • Age: {item.recoveryAge || '2h'}
                  </p>
                </div>
                <Button size="sm" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={() => handleReconcile(item)}>
                  Reconcile (Demo)
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
                <th className="px-4 py-3.5">Ref</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Package / Service</th>
                <th className="px-4 py-3.5">Pax</th>
                <th className="px-4 py-3.5 text-right">Total</th>
                <th className="px-4 py-3.5">Channel</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-gold-deep">
                    {b.reference}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium">{b.customerName || b.travellers[0]?.fullName}</div>
                    <div className="text-[11px] text-obsidian/60">
                      {b.customerEmail || b.travellers[0]?.email}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-obsidian/80">{b.itemTitle}</td>
                  <td className="px-4 py-3.5">{b.passengerCount}</td>
                  <td className="px-4 py-3.5 text-right font-mono">{formatInrExact(b.totalPayableInr)}</td>
                  <td className="px-4 py-3.5 text-xs">{b.channel || 'Website'}</td>
                  <td className="px-4 py-3.5">
                    <BookingStatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3.5 text-xs">{formatReadableDate(b.createdAt)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(b)}
                      className="inline-flex items-center gap-1 rounded-full border border-obsidian/15 px-3 py-1 text-xs hover:border-gold"
                    >
                      <Eye className="h-3.5 w-3.5" /> Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details & Status Change Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Booking ${selected?.reference || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="space-y-1">
              <p><strong>Item:</strong> {selected.itemTitle}</p>
              <p><strong>Route:</strong> {selected.route}</p>
              <p><strong>Travel Date:</strong> {formatReadableDate(selected.travelDate)}</p>
              <p><strong>Total:</strong> {formatInrExact(selected.totalPayableInr)}</p>
              <p><strong>Supplier:</strong> {selected.supplierName} — {selected.supplierStatus}</p>
            </div>

            <div className="border-t border-ink/12 pt-3">
              <label htmlFor="adm-bk-status" className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                Update Demo Booking Status
              </label>
              <select
                id="adm-bk-status"
                value={selected.status}
                onChange={(e) => {
                  const nextStatus = e.target.value as BookingStatus;
                  updateStatus(selected.id, nextStatus);
                  setSelected({ ...selected, status: nextStatus });
                  toast.success(`Demo status updated to ${nextStatus}`);
                }}
                className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2 text-sm text-ink"
              >
                {ALL_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
