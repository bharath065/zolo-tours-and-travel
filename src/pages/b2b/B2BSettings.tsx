import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const INITIAL_AGENCY = {
  agencyName: 'Zolo Partner Holidays (Demo)',
  contactName: 'Ravi Chandran',
  email: 'agent@saestravels.com',
  phone: '+91 98410 11223',
  address: 'Anna Salai, Chennai, Tamil Nadu, India (Placeholder)',
  notifyBooking: true,
  notifyCommission: true,
};

export const B2BSettings: React.FC = () => {
  const [form, setForm] = useState(INITIAL_AGENCY);
  const [currPw, setCurrPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.agencyName.trim() || !form.email.trim()) {
      toast.error('Agency name and email are required.');
      return;
    }
    toast.success('Agency profile settings saved locally (Demo).');
  };

  const handleSavePw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPw || newPw.length < 6 || newPw !== confirmPw) {
      toast.error('Enter current password and matching 6+ character new passwords.');
      return;
    }
    setCurrPw('');
    setNewPw('');
    setConfirmPw('');
    toast.success('Demo agent password update simulated (no server auth connected).');
  };

  const inputCls = 'w-full rounded-xl border border-obsidian/15 bg-soft-white px-4 py-2.5 text-sm';

  return (
    <div className="max-w-3xl space-y-6">
      <SEO title="B2B Agency Settings" path="/b2b/settings" noIndex />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Partner Settings
          </h1>
          <p className="text-xs text-obsidian/65">Agency profile &amp; demo security preferences.</p>
        </div>
        <Badge variant="amber" tone="light">Demo Mode</Badge>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-4 rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl uppercase text-obsidian">Agency Details</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-obsidian/70">Agency Name</label>
            <input
              type="text"
              value={form.agencyName}
              onChange={(e) => setForm({ ...form, agencyName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-obsidian/70">Contact Name</label>
            <input
              type="text"
              value={form.contactName}
              onChange={(e) => setForm({ ...form, contactName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-obsidian/70">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-obsidian/70">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-obsidian/70">Office Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className={inputCls}
          />
        </div>

        <div className="space-y-2 pt-2 text-sm">
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.notifyBooking}
              onChange={(e) => setForm({ ...form, notifyBooking: e.target.checked })}
            />
            <span>Notify on sub-agent booking confirmation (Demo)</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={form.notifyCommission}
              onChange={(e) => setForm({ ...form, notifyCommission: e.target.checked })}
            />
            <span>Monthly commission statement alerts (Demo)</span>
          </label>
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="submit">Save Settings</Button>
          <Button
            type="button"
            variant="ghost"
            className="text-obsidian hover:bg-obsidian/10"
            onClick={() => setForm(INITIAL_AGENCY)}
          >
            Reset
          </Button>
        </div>
      </form>

      <form onSubmit={handleSavePw} className="space-y-4 rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl uppercase text-obsidian">Password Update (Demo)</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <input
            type="password"
            placeholder="Current password"
            value={currPw}
            onChange={(e) => setCurrPw(e.target.value)}
            className={inputCls}
          />
          <input
            type="password"
            placeholder="New password"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
            className={inputCls}
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
            className={inputCls}
          />
        </div>
        <Button type="submit" size="sm">
          Simulate Password Update
        </Button>
      </form>
    </div>
  );
};
