import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Edit3, Eye, Plus, Search, Shield, UserCheck, UserX } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { AdminUserRecord, UserRole } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';

export const AdminUsers: React.FC = () => {
  const { users, addUser, updateUser } = useCatalogStore();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Suspended'>('all');

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<AdminUserRecord | null>(null);
  const [viewTarget, setViewTarget] = useState<AdminUserRecord | null>(null);

  const [newForm, setNewForm] = useState({ name: '', email: '', role: 'customer' as UserRole });

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (statusFilter !== 'all' && u.status !== statusFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      }
      return true;
    });
  }, [users, roleFilter, statusFilter, query]);

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.name.trim() || !newForm.email.trim()) {
      toast.error('Name and email are required.');
      return;
    }
    addUser({
      name: newForm.name.trim(),
      email: newForm.email.trim(),
      role: newForm.role,
      status: 'Active',
    });
    setNewForm({ name: '', email: '', role: 'customer' });
    setAddOpen(false);
    toast.success('Demo user created locally.');
  };

  return (
    <div className="space-y-6">
      <SEO title="Admin User Management" path="/admin/users" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            User Management
          </h1>
          <p className="text-xs text-obsidian/65">
            Create, edit, inspect, and toggle account status in local browser demonstration state.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email..."
              className="w-52 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <select
            aria-label="Filter role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
            className="rounded-full border border-obsidian/15 bg-white px-3 py-2 text-xs"
          >
            <option value="all">All Roles</option>
            <option value="customer">Customer</option>
            <option value="agent">Agent</option>
            <option value="admin">Admin</option>
          </select>
          <select
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'Active' | 'Suspended')}
            className="rounded-full border border-obsidian/15 bg-white px-3 py-2 text-xs"
          >
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
          </select>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setAddOpen(true)}>
            Add User
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Bookings</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-xs text-obsidian/60">{u.email}</div>
                  </td>
                  <td className="px-5 py-3.5 uppercase font-mono text-xs">{u.role}</td>
                  <td className="px-5 py-3.5 font-mono">{u.bookingCount}</td>
                  <td className="px-5 py-3.5">
                    <Badge variant={u.status === 'Active' ? 'emerald' : 'rose'} tone="light">{u.status}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-xs">{u.joinDate}</td>
                  <td className="px-5 py-3.5 text-right space-x-1">
                    <button
                      type="button"
                      aria-label={`View ${u.name}`}
                      onClick={() => setViewTarget(u)}
                      className="rounded-lg p-1.5 hover:bg-obsidian/5"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Edit ${u.name}`}
                      onClick={() => setEditTarget(u)}
                      className="rounded-lg p-1.5 hover:bg-obsidian/5"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Toggle status for ${u.name}`}
                      onClick={() => {
                        const next = u.status === 'Active' ? 'Suspended' : 'Active';
                        updateUser(u.id, { status: next });
                        toast.success(`${u.name} marked ${next} (Demo local state).`);
                      }}
                      className="rounded-lg p-1.5 hover:bg-obsidian/5"
                    >
                      {u.status === 'Active' ? (
                        <UserX className="h-4 w-4 text-rose-600" />
                      ) : (
                        <UserCheck className="h-4 w-4 text-emerald-600" />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Create Demo User">
        <form onSubmit={handleAddUser} className="space-y-4">
          <input
            type="text"
            placeholder="Full Name *"
            value={newForm.name}
            onChange={(e) => setNewForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <input
            type="email"
            placeholder="Email Address *"
            value={newForm.email}
            onChange={(e) => setNewForm((f) => ({ ...f, email: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <select
            value={newForm.role}
            onChange={(e) => setNewForm((f) => ({ ...f, role: e.target.value as UserRole }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          >
            <option value="customer">Customer</option>
            <option value="agent">Agent</option>
            <option value="admin">Admin</option>
          </select>
          <Button type="submit">Create User (Demo)</Button>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Demo User">
        {editTarget && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateUser(editTarget.id, editTarget);
              setEditTarget(null);
              toast.success('Updated user locally.');
            }}
            className="space-y-4"
          >
            <input
              type="text"
              value={editTarget.name}
              onChange={(e) => setEditTarget({ ...editTarget, name: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
            <input
              type="email"
              value={editTarget.email}
              onChange={(e) => setEditTarget({ ...editTarget, email: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
            <select
              value={editTarget.role}
              onChange={(e) => setEditTarget({ ...editTarget, role: e.target.value as UserRole })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            >
              <option value="customer">Customer</option>
              <option value="agent">Agent</option>
              <option value="admin">Admin</option>
            </select>
            <Button type="submit">Save Changes</Button>
          </form>
        )}
      </Modal>

      {/* View User Modal */}
      <Modal open={!!viewTarget} onClose={() => setViewTarget(null)} title={viewTarget?.name || ''}>
        {viewTarget && (
          <div className="space-y-2 text-sm">
            <p><strong>Email:</strong> {viewTarget.email}</p>
            <p><strong>Role:</strong> <Shield className="inline h-3.5 w-3.5 text-brass-dark" /> {viewTarget.role}</p>
            <p><strong>Status:</strong> {viewTarget.status}</p>
            <p><strong>Sample Bookings:</strong> {viewTarget.bookingCount}</p>
            <p><strong>Joined:</strong> {viewTarget.joinDate}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};
