import React, { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { B2B_MONTHLY_COMMISSIONS } from '@/services/mock/portalData';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { formatInrExact } from '@/utils/currency';

export const B2BCommissions: React.FC = () => {
  const [selectedMonth, setSelectedMonth] = useState('All');

  const rows = useMemo(() => {
    if (selectedMonth === 'All') return B2B_MONTHLY_COMMISSIONS;
    return B2B_MONTHLY_COMMISSIONS.filter((m) => m.month === selectedMonth);
  }, [selectedMonth]);

  const totalRev = rows.reduce((acc, r) => acc + r.revenueInr, 0);
  const totalComm = rows.reduce((acc, r) => acc + r.commissionInr, 0);
  const totalBookings = rows.reduce((acc, r) => acc + r.bookings, 0);

  return (
    <div className="space-y-6">
      <SEO title="B2B Commission Reports" path="/b2b/commissions" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Commission Reports
          </h1>
          <p className="text-xs text-obsidian/65">
            Sample June–November 2026 monthly partner earnings breakdown (demonstration data).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="amber" tone="light">Sample Data</Badge>
          <select
            aria-label="Filter commission month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-full border border-obsidian/15 bg-white px-4 py-2 text-xs text-obsidian"
          >
            <option value="All">All Months (Jun–Nov 2026)</option>
            {B2B_MONTHLY_COMMISSIONS.map((m) => (
              <option key={m.month} value={m.month}>
                {m.month}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Bookings</span>
          <div className="mt-2 font-display text-3xl font-bold text-obsidian">{totalBookings}</div>
        </div>
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Gross Revenue (Sample)</span>
          <div className="mt-2 font-display text-3xl font-bold text-obsidian">{formatInrExact(totalRev)}</div>
        </div>
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Commission (Sample)</span>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-700">{formatInrExact(totalComm)}</div>
        </div>
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Avg Commission Rate</span>
          <div className="mt-2 font-display text-3xl font-bold text-gold-deep">7.5%</div>
        </div>
      </div>

      {/* Interactive Chart */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-display text-xl uppercase text-obsidian">
          Revenue vs Commission Trend
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
              <Tooltip formatter={(val: number) => formatInrExact(val)} />
              <Area type="monotone" dataKey="revenueInr" name="Sample Revenue" stroke="#071016" fill="#172832" fillOpacity={0.12} />
              <Area type="monotone" dataKey="commissionInr" name="Sample Commission" stroke="#D9A83C" fill="#E6B64F" fillOpacity={0.35} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
              <th className="px-5 py-3.5">Month</th>
              <th className="px-5 py-3.5">Bookings</th>
              <th className="px-5 py-3.5 text-right">Revenue (Sample)</th>
              <th className="px-5 py-3.5 text-right">Commission (Sample)</th>
              <th className="px-5 py-3.5 text-right">Avg %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-obsidian/10">
            {rows.map((r) => (
              <tr key={r.month}>
                <td className="px-5 py-3.5 font-medium">{r.month}</td>
                <td className="px-5 py-3.5">{r.bookings}</td>
                <td className="px-5 py-3.5 text-right font-mono">{formatInrExact(r.revenueInr)}</td>
                <td className="px-5 py-3.5 text-right font-mono text-emerald-700">
                  {formatInrExact(r.commissionInr)}
                </td>
                <td className="px-5 py-3.5 text-right font-mono">{r.avgRate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
