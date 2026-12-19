import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Edit3, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { SubAgent } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';

export const B2BSubAgents: React.FC = () => {
  const { subAgents, addSubAgent, updateSubAgent, deleteSubAgent } = useCatalogStore();
  const [query, setQuery] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [viewAgent, setViewAgent] = useState<SubAgent | null>(null);
  const [editAgent, setEditAgent] = useState<SubAgent | null>(null);

  const [form, setForm] = useState({
    agencyName: '',
    contactName: '',
    email: '',
    phone: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subAgents;
    return subAgents.filter(
      (s) =>
        s.agencyName.toLowerCase().includes(q) ||
        s.contactName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q),
    );
  }, [subAgents, query]);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agencyName.trim() || !form.contactName.trim() || !form.email.trim()) {
      toast.error('Please complete agency, contact name, and email.');
      return;
    }
    addSubAgent({
      agencyName: form.agencyName.trim(),
      contactName: form.contactName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim() || '+91 98400 00000',
      status: 'Pending',
    });
    setForm({ agencyName: '', contactName: '', email: '', phone: '' });
    setShowInvite(false);
    toast.success('Demo sub-agent created locally (invitation simulated — no email sent).');
  };

  const cycleStatus = (agent: SubAgent) => {
    const next: SubAgent['status'] =
      agent.status === 'Pending'
        ? 'Active'
        : agent.status === 'Active'
          ? 'Inactive'
          : 'Active';
    updateSubAgent(agent.id, { status: next });
    toast.success(`${agent.agencyName} marked ${next} (local demo state).`);
  };

  return (
    <div className="space-y-6">
      <SEO title="B2B Sub-Agents Management" path="/b2b/sub-agents" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Sub-Agent Network
          </h1>
          <p className="text-xs text-obsidian/65">
            Create, inspect, edit, or toggle partner sub-agents in local browser state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search sub-agents..."
              className="w-56 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setShowInvite((v) => !v)}>
            Add Sub-Agent
          </Button>
        </div>
      </div>

      {showInvite && (
        <form
          onSubmit={handleInvite}
          className="grid grid-cols-1 gap-4 rounded-3xl border border-gold bg-white p-6 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            placeholder="Agency Name *"
            value={form.agencyName}
            onChange={(e) => setForm((f) => ({ ...f, agencyName: e.target.value }))}
            className="rounded-xl border border-obsidian/15 bg-soft-white px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            placeholder="Contact Name *"
            value={form.contactName}
            onChange={(e) => setForm((f) => ({ ...f, contactName: e.target.value }))}
            className="rounded-xl border border-obsidian/15 bg-soft-white px-3.5 py-2.5 text-sm"
          />
          <input
            type="email"
            placeholder="Email *"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="rounded-xl border border-obsidian/15 bg-soft-white px-3.5 py-2.5 text-sm"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="rounded-xl border border-obsidian/15 bg-soft-white px-3.5 py-2.5 text-sm"
          />
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="flex-1">
              Create &amp; Invite (Demo)
            </Button>
          </div>
        </form>
      )}

      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
                <th className="px-5 py-3.5">Agency</th>
                <th className="px-5 py-3.5">Contact</th>
                <th className="px-5 py-3.5">Email / Phone</th>
                <th className="px-5 py-3.5">Bookings</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {filtered.map((s) => (
                <tr key={s.id}>
                  <td className="px-5 py-3.5 font-semibold">{s.agencyName}</td>
                  <td className="px-5 py-3.5">{s.contactName}</td>
                  <td className="px-5 py-3.5 text-xs text-obsidian/70">
                    <div>{s.email}</div>
                    <div>{s.phone}</div>
                  </td>
                  <td className="px-5 py-3.5 font-mono">{s.bookingsCount}</td>
                  <td className="px-5 py-3.5">
                    <button type="button" onClick={() => cycleStatus(s)} title="Click to toggle status">
                      <Badge
                        variant={
                          s.status === 'Active' ? 'emerald' : s.status === 'Pending' ? 'amber' : 'slate'
                        }
                      >
                        {s.status}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    <button
                      type="button"
                      aria-label={`View ${s.agencyName}`}
                      onClick={() => setViewAgent(s)}
                      className="rounded-lg p-1.5 text-obsidian/70 hover:bg-obsidian/5"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${s.agencyName}`}
                      onClick={() => setEditAgent(s)}
                      className="rounded-lg p-1.5 text-obsidian/70 hover:bg-obsidian/5"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${s.agencyName}`}
                      onClick={() => {
                        deleteSubAgent(s.id);
                        toast.success(`Removed ${s.agencyName} from demo list.`);
                      }}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!viewAgent} onClose={() => setViewAgent(null)} title={viewAgent?.agencyName || ''}>
        {viewAgent && (
          <div className="space-y-2 text-sm">
            <p><strong>Contact:</strong> {viewAgent.contactName}</p>
            <p><strong>Email:</strong> {viewAgent.email}</p>
            <p><strong>Phone:</strong> {viewAgent.phone}</p>
            <p><strong>Status:</strong> {viewAgent.status}</p>
            <p><strong>Demo Bookings:</strong> {viewAgent.bookingsCount}</p>
            <p><strong>Joined:</strong> {viewAgent.joinedDate}</p>
          </div>
        )}
      </Modal>

      <Modal open={!!editAgent} onClose={() => setEditAgent(null)} title="Edit Sub-Agent (Demo)">
        {editAgent && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateSubAgent(editAgent.id, editAgent);
              setEditAgent(null);
              toast.success('Updated sub-agent locally.');
            }}
            className="space-y-3"
          >
            <input
              type="text"
              value={editAgent.agencyName}
              onChange={(e) => setEditAgent({ ...editAgent, agencyName: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2 text-sm text-ink"
            />
            <input
              type="text"
              value={editAgent.contactName}
              onChange={(e) => setEditAgent({ ...editAgent, contactName: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2 text-sm text-ink"
            />
            <input
              type="email"
              value={editAgent.email}
              onChange={(e) => setEditAgent({ ...editAgent, email: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2 text-sm text-ink"
            />
            <Button type="submit">Save Changes</Button>
          </form>
        )}
      </Modal>
    </div>
  );
};
