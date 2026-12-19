import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, MessageSquarePlus, Search } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { EnquiryRecord } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';
import { formatReadableDate } from '@/utils/storage';

const STATUSES: EnquiryRecord['status'][] = ['Open', 'In Progress', 'Resolved', 'Closed'];
const AGENTS = [
  'Zolo Holidays Desk (Unassigned)',
  'Anitha M (Holidays Desk)',
  'Karan S (Island Specialist)',
  'MICE Team',
  'Dubai Desk',
];

export const AdminEnquiries: React.FC = () => {
  const { enquiries, updateEnquiry } = useCatalogStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryRecord['status']>('All');
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const filtered = useMemo(() => {
    return enquiries.filter((e) => {
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          e.fullName.toLowerCase().includes(q) ||
          e.destination.toLowerCase().includes(q) ||
          e.reference.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enquiries, statusFilter, query]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !noteInput.trim()) return;
    const nextNotes = [`${new Date().toLocaleDateString('en-IN')}: ${noteInput.trim()}`, ...selected.internalNotes];
    updateEnquiry(selected.id, { internalNotes: nextNotes });
    setSelected({ ...selected, internalNotes: nextNotes });
    setNoteInput('');
    toast.success('Internal demo note saved locally.');
  };

  return (
    <div className="space-y-6">
      <SEO title="Admin Enquiry Management" path="/admin/enquiries" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Enquiry Management ({enquiries.length})
          </h1>
          <p className="text-xs text-obsidian/65">
            Enquiries submitted via `/enquiry` or package pages appear here immediately in local state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, destination or ID..."
              className="w-60 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <select
            aria-label="Filter enquiry status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | EnquiryRecord['status'])}
            className="rounded-full border border-obsidian/15 bg-white px-3.5 py-2 text-xs"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((enq) => (
          <div
            key={enq.id}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-gold-deep">{enq.reference}</span>
                <Badge
                  variant={
                    enq.status === 'Open'
                      ? 'amber'
                      : enq.status === 'In Progress'
                        ? 'gold'
                        : enq.status === 'Resolved'
                          ? 'emerald'
                          : 'slate'
                  }
                >
                  {enq.status}
                </Badge>
                <span className="text-xs text-obsidian/60">{enq.vacationType}</span>
              </div>

              <h2 className="mt-2 font-display text-2xl uppercase text-obsidian">
                {enq.fullName} → {enq.destination}
              </h2>
              <p className="text-xs text-obsidian/70">
                {enq.email} • {enq.dialCode} {enq.phone} • Travel:{' '}
                <strong>{formatReadableDate(enq.travelDate)}</strong> • {enq.adults}A/{enq.children}C •{' '}
                {enq.budget}
              </p>
              <p className="mt-1 text-xs text-obsidian/60">
                Assigned: <strong>{enq.assignedAgent}</strong> • Created: {enq.createdAt}
              </p>
            </div>

            <Button
              size="sm"
              variant="secondary"
              icon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => setSelected(enq)}
            >
              Manage Enquiry
            </Button>
          </div>
        ))}
      </div>

      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Enquiry ${selected?.reference || ''}`}>
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="space-y-1 text-ink/80">
              <p><strong className="text-ink">Traveller:</strong> {selected.fullName} ({selected.city})</p>
              <p><strong className="text-ink">Destination:</strong> {selected.destination}</p>
              <p><strong className="text-ink">Contact:</strong> {selected.email} | {selected.dialCode} {selected.phone}</p>
              <p><strong className="text-ink">Pax &amp; Budget:</strong> {selected.adults} Adults, {selected.children} Children · {selected.budget}</p>
              {selected.specialRequirements && (
                <p><strong className="text-ink">Notes:</strong> {selected.specialRequirements}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-ink/12 pt-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone">Status</label>
                <select
                  value={selected.status}
                  onChange={(e) => {
                    const next = e.target.value as EnquiryRecord['status'];
                    updateEnquiry(selected.id, { status: next });
                    setSelected({ ...selected, status: next });
                    toast.success(`Status changed to ${next}`);
                  }}
                  className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2 text-xs text-ink"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone">Assigned Agent</label>
                <select
                  value={selected.assignedAgent}
                  onChange={(e) => {
                    const next = e.target.value;
                    updateEnquiry(selected.id, { assignedAgent: next });
                    setSelected({ ...selected, assignedAgent: next });
                    toast.success(`Assigned to ${next}`);
                  }}
                  className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2 text-xs text-ink"
                >
                  {AGENTS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="border-t border-ink/12 pt-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">Internal Demo History</span>
              <ul className="mt-2 space-y-1 text-xs text-ink/80">
                {selected.internalNotes.map((n, idx) => (
                  <li key={idx}>• {n}</li>
                ))}
              </ul>
              <form onSubmit={handleAddNote} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add internal note..."
                  className="flex-1 rounded-md border border-ink/16 bg-paper px-3 py-2 text-xs text-ink"
                />
                <Button type="submit" size="sm" icon={<MessageSquarePlus className="h-3.5 w-3.5" />}>
                  Add
                </Button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
