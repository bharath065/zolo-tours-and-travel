import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Download, RotateCcw, Save, Upload } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { useBookingsStore } from '@/stores/bookings';
import { useUiStore } from '@/stores/ui';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';
import type { CurrencyCode, LanguageCode } from '@/types';

export const AdminSettings: React.FC = () => {
  const {
    adminSettings,
    saveAdminSettings,
    exportBackupJson,
    restoreBackupJson,
    resetAllDemoData,
  } = useCatalogStore();
  const resetDemoBookings = useBookingsStore((s) => s.resetDemoBookings);
  const { setCurrency, setLanguage } = useUiStore();

  const [form, setForm] = useState(adminSettings);
  const [pendingRestoreJson, setPendingRestoreJson] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAdminSettings(form);
    setCurrency(form.defaultCurrency as CurrencyCode);
    const langMap: Record<string, LanguageCode> = {
      English: 'en',
      Tamil: 'ta',
      Hindi: 'hi',
    };
    if (langMap[form.defaultLanguage]) setLanguage(langMap[form.defaultLanguage]);
    toast.success('Admin & UI settings saved locally.');
  };

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saes-demo-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded JSON demonstration state backup.');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingRestoreJson(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const confirmRestore = () => {
    if (!pendingRestoreJson) return;
    const ok = restoreBackupJson(pendingRestoreJson);
    setPendingRestoreJson(null);
    if (ok) {
      toast.success('Restored local demo state from JSON backup.');
    } else {
      toast.error('Invalid backup JSON format — missing expected Zolo backup fields.');
    }
  };

  const inputCls = 'w-full rounded-xl border border-obsidian/15 bg-soft-white px-4 py-2.5 text-sm';

  return (
    <div className="max-w-4xl space-y-6">
      <SEO title="Admin System Settings" path="/admin/settings" noIndex />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            System Settings (Demo)
          </h1>
          <p className="text-xs text-obsidian/65">
            Local UI configuration, mock security presentation, and JSON backup/restore.
          </p>
        </div>
        <Badge variant="amber" tone="light">UI-Only Configuration</Badge>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm space-y-4">
          <h2 className="font-display text-xl uppercase text-obsidian">General</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-obsidian/70">Site Name</label>
              <input
                type="text"
                value={form.siteName}
                onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-obsidian/70">Default Currency</label>
              <select
                value={form.defaultCurrency}
                onChange={(e) =>
                  setForm({ ...form, defaultCurrency: e.target.value as 'INR' | 'USD' | 'EUR' })
                }
                className={inputCls}
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-obsidian/70">Default Language</label>
              <select
                value={form.defaultLanguage}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultLanguage: e.target.value as 'English' | 'Tamil' | 'Hindi',
                  })
                }
                className={inputCls}
              >
                <option value="English">English</option>
                <option value="Tamil">Tamil</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-obsidian/70">Time Zone</label>
              <select
                value={form.timezone}
                onChange={(e) => setForm({ ...form, timezone: e.target.value as 'IST' | 'UTC' })}
                className={inputCls}
              >
                <option value="IST">IST (UTC+5:30)</option>
                <option value="UTC">UTC</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm space-y-3">
          <h2 className="font-display text-xl uppercase text-obsidian">Notifications</h2>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.notifyNewBooking}
              onChange={(e) => setForm({ ...form, notifyNewBooking: e.target.checked })}
            />
            <span>Alert on new customer bookings (Demo)</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.notifyRecoveryAlert}
              onChange={(e) => setForm({ ...form, notifyRecoveryAlert: e.target.checked })}
            />
            <span>Alert on supplier recovery queue items (Demo)</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm">
            <input
              type="checkbox"
              checked={form.notifySystemUpdates}
              onChange={(e) => setForm({ ...form, notifySystemUpdates: e.target.checked })}
            />
            <span>System &amp; maintenance notifications (Demo)</span>
          </label>
        </div>

        {/* SMTP & Security Presentation */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl uppercase text-obsidian">SMTP Presentation</h2>
              <Badge variant="slate" tone="light">UI-Only</Badge>
            </div>
            <input
              type="text"
              value={form.smtpHost}
              onChange={(e) => setForm({ ...form, smtpHost: e.target.value })}
              placeholder="SMTP Host"
              className={inputCls}
            />
            <input
              type="email"
              value={form.smtpEmail}
              onChange={(e) => setForm({ ...form, smtpEmail: e.target.value })}
              placeholder="Sender Email"
              className={inputCls}
            />
          </div>

          <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl uppercase text-obsidian">Security Presentation</h2>
              <Badge variant="amber" tone="light">No Server Effect</Badge>
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.twoFactorEnabled}
                onChange={(e) => setForm({ ...form, twoFactorEnabled: e.target.checked })}
              />
              <span>Require 2FA (Visual Demo Setting)</span>
            </label>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={form.rateLimitEnabled}
                onChange={(e) => setForm({ ...form, rateLimitEnabled: e.target.checked })}
              />
              <span>API Rate Limiting (Visual Demo Setting)</span>
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-obsidian/60">Auto-Logout (mins)</span>
                <input
                  type="number"
                  value={form.autoLogoutMinutes}
                  onChange={(e) => setForm({ ...form, autoLogoutMinutes: Number(e.target.value) })}
                  className={inputCls}
                />
              </div>
              <div>
                <span className="text-obsidian/60">Log Retention (days)</span>
                <input
                  type="number"
                  value={form.logRetentionDays}
                  onChange={(e) => setForm({ ...form, logRetentionDays: Number(e.target.value) })}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>

        <Button type="submit" icon={<Save className="h-4 w-4" />}>
          Save Local Settings
        </Button>
      </form>

      {/* Data & Backup */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm space-y-4">
        <h2 className="font-display text-xl uppercase text-obsidian">Demo Data &amp; Backup</h2>
        <p className="text-xs text-obsidian/65">
          Export your current browser demo catalog/enquiries/users to JSON, restore from a backup file, or reset everything back to initial defaults.
        </p>

        <div className="flex flex-wrap gap-3">
          <Button size="sm" variant="secondary" icon={<Download className="h-3.5 w-3.5" />} onClick={handleExportBackup}>
            Export JSON Backup
          </Button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-obsidian/20 px-4 py-2 text-xs font-medium hover:border-gold">
            <Upload className="h-3.5 w-3.5" />
            <span>Restore JSON Backup</span>
            <input type="file" accept="application/json" onChange={handleFileSelect} className="sr-only" />
          </label>

          <Button
            size="sm"
            variant="danger"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => {
              resetAllDemoData();
              resetDemoBookings();
              toast.success('All local demo data reset to initial baseline.');
            }}
          >
            Reset All Demo Data
          </Button>
        </div>
      </div>

      {/* Confirm Restore Modal */}
      <Modal
        open={!!pendingRestoreJson}
        onClose={() => setPendingRestoreJson(null)}
        title="Confirm JSON Backup Restore"
      >
        <div className="space-y-4 text-sm">
          <p className="text-ink-secondary">
            Restoring this backup will overwrite your current local packages, offers, blogs, users, and enquiries. Proceed?
          </p>
          <div className="flex gap-3">
            <Button onClick={confirmRestore}>Confirm Restore</Button>
            <Button variant="ghost" onClick={() => setPendingRestoreJson(null)}>
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
