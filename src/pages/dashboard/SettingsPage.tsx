import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useUiStore } from '@/stores/ui';
import { CURRENCY_CONFIG } from '@/utils/currency';
import type { CurrencyCode } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export const SettingsPage: React.FC = () => {
  const { currency, setCurrency, notifications, setNotifications } = useUiStore();
  const [currPass, setCurrPass] = useState('');
  const [newPass, setNewPass] = useState('');

  const handlePasswordDemo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currPass || newPass.length < 6) {
      toast.error('Enter current password and a new password (min 6 characters).');
      return;
    }
    setCurrPass('');
    setNewPass('');
    toast.success('Demo security action simulated — no server password stored.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <SEO title="Settings — Customer Dashboard" path="/dashboard/settings" noIndex />

      <div>
        <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
          Account Preferences
        </h1>
        <p className="text-xs text-obsidian/65">
          Currency and notification preferences persist locally in your browser.
        </p>
      </div>

      {/* Currency */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <h2 className="font-display text-xl uppercase text-obsidian">Display Currency</h2>
        <p className="mt-1 text-xs text-obsidian/65">
          Updates shared price displays across Zolo tours & travels using illustrative conversion factors.
        </p>
        <select
          aria-label="Preferred display currency"
          value={currency}
          onChange={(e) => {
            setCurrency(e.target.value as CurrencyCode);
            toast.success(`Display currency switched to ${e.target.value} (illustrative)`);
          }}
          className="mt-4 w-full max-w-xs rounded-xl border border-obsidian/15 bg-soft-white px-4 py-2.5 text-sm text-obsidian"
        >
          {Object.values(CURRENCY_CONFIG).map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} — {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Notifications */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm space-y-3">
        <h2 className="font-display text-xl uppercase text-obsidian">Notification Preferences</h2>
        {[
          { key: 'email' as const, label: 'Email itinerary & trip summary updates (Demo)' },
          { key: 'booking' as const, label: 'Booking status change alerts (Demo)' },
          { key: 'promotional' as const, label: 'Seasonal holiday offers & campaigns (Demo)' },
        ].map((item) => (
          <label key={item.key} className="flex cursor-pointer items-center gap-3 text-sm text-obsidian/85">
            <input
              type="checkbox"
              checked={notifications[item.key]}
              onChange={(e) => {
                setNotifications({ [item.key]: e.target.checked });
                toast.success('Notification preference saved locally.');
              }}
              className="h-4 w-4 accent-gold-deep"
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>

      {/* Password Demo */}
      <form
        onSubmit={handlePasswordDemo}
        className="space-y-4 rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl uppercase text-obsidian">Change Password</h2>
          <Badge variant="amber" tone="light">Demo Only — No Backend Security</Badge>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            type="password"
            placeholder="Current password"
            value={currPass}
            onChange={(e) => setCurrPass(e.target.value)}
            className="rounded-xl border border-obsidian/15 bg-soft-white px-4 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="New password (min 6 chars)"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            className="rounded-xl border border-obsidian/15 bg-soft-white px-4 py-2.5 text-sm"
          />
        </div>
        <Button type="submit" size="sm">
          Simulate Password Update
        </Button>
      </form>
    </div>
  );
};
