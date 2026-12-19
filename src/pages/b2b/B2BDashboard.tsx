import React from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, Briefcase, IndianRupee, TrendingUp, Users } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { B2B_MONTHLY_COMMISSIONS } from '@/services/mock/portalData';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

export const B2BDashboard: React.FC = () => {
  const b2bBookings = useCatalogStore((s) => s.b2bBookings);
  const subAgents = useCatalogStore((s) => s.subAgents);

  const kpis = [
    { label: 'Total Bookings (Sample)', val: '247', delta: '+14%', icon: <Briefcase className="h-5 w-5" /> },
    { label: 'Current Month Revenue (Sample)', val: '₹48,50,000', delta: '+19%', icon: <IndianRupee className="h-5 w-5" /> },
    { label: 'Commission Earned (Sample)', val: '₹3,42,000', delta: '+12%', icon: <TrendingUp className="h-5 w-5" /> },
    { label: 'Sub-Agents', val: String(subAgents.length + 9), delta: 'Active Network', icon: <Users className="h-5 w-5" /> },
  ];

  return (
    <div className="space-y-8">
      <SEO title="B2B Agent Dashboard" path="/b2b" noIndex />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Partner Overview
          </h1>
          <p className="text-xs text-obsidian/65">
            Sample partner statistics and local demonstration records — not connected to live GDS settlement feeds.
          </p>
        </div>
        <Badge variant="amber" tone="light">Sample Data</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border border-obsidian/10 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-gold-deep">
              <span className="text-xs font-medium text-obsidian/70">{k.label}</span>
              {k.icon}
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-obsidian">{k.val}</div>
            <span className="mt-1 inline-block font-mono text-[11px] text-emerald-700">{k.delta}</span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl uppercase text-obsidian">
            Monthly Commission Trend (Jun–Nov 2026 Sample)
          </h2>
          <Link to="/b2b/commissions" className="text-xs font-medium text-gold-deep hover:underline">
            Full Report →
          </Link>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={B2B_MONTHLY_COMMISSIONS}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(value: number) => formatInrExact(value)} />
              <Bar dataKey="commissionInr" name="Sample Commission" fill="#E6B64F" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent 5 Bookings */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl uppercase text-obsidian">Recent Partner Bookings</h2>
          <Link to="/b2b/bookings" className="inline-flex items-center gap-1 text-xs font-medium text-gold-deep hover:underline">
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 font-mono text-[11px] uppercase text-obsidian/60">
                <th className="py-2.5 pr-4">Reference</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Package</th>
                <th className="py-2.5 pr-4">Travel Date</th>
                <th className="py-2.5 pr-4 text-right">Amount</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {b2bBookings.slice(0, 5).map((b) => (
                <tr key={b.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-gold-deep">
                    {b.reference}
                  </td>
                  <td className="py-3 pr-4 font-medium">{b.customer}</td>
                  <td className="py-3 pr-4 text-obsidian/75">{b.packageName}</td>
                  <td className="py-3 pr-4 text-xs">{formatReadableDate(b.travelDate)}</td>
                  <td className="py-3 pr-4 text-right font-mono">{formatInrExact(b.amountInr)}</td>
                  <td className="py-3 text-right">
                    <span className="rounded-full bg-obsidian/5 px-2.5 py-0.5 text-xs font-medium">
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
