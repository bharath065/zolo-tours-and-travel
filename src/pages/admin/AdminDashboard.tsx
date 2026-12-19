import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Briefcase, IndianRupee, MessageSquare, Package, TrendingUp, Users } from 'lucide-react';
import { ADMIN_REVENUE_SERIES } from '@/services/mock/portalData';
import { useBookingsStore } from '@/stores/bookings';
import { useCatalogStore } from '@/stores/catalog';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { formatInrExact } from '@/utils/currency';

export const AdminDashboard: React.FC = () => {
  const bookings = useBookingsStore((s) => s.bookings);
  const { packages, enquiries, users } = useCatalogStore();
  const [period, setPeriod] = useState<'6m' | '3m'>('6m');

  const chartData = useMemo(
    () => (period === '3m' ? ADMIN_REVENUE_SERIES.slice(-3) : ADMIN_REVENUE_SERIES),
    [period],
  );

  const openEnqCount = enquiries.filter((e) => e.status === 'Open' || e.status === 'In Progress').length;

  const kpis = [
    { label: 'Total Bookings (Sample)', val: String(1244 + bookings.length), delta: '+18%', icon: <Briefcase className="h-5 w-5" /> },
    { label: 'Active Users (Sample)', val: String(3837 + users.length), delta: '+12%', icon: <Users className="h-5 w-5" /> },
    { label: 'Revenue This Month (Demo)', val: '₹2,48,50,000', delta: '+22%', icon: <IndianRupee className="h-5 w-5" /> },
    { label: 'Open Enquiries', val: String(openEnqCount), delta: 'Live Local Count', icon: <MessageSquare className="h-5 w-5" /> },
    { label: 'Live Packages', val: String(packages.length), delta: 'Synced Catalog', icon: <Package className="h-5 w-5" /> },
    { label: 'Conversion Rate (Sample)', val: '4.8%', delta: '+0.3%', icon: <TrendingUp className="h-5 w-5" /> },
  ];

  const activities = [
    ...bookings.slice(0, 3).map((b) => ({
      id: b.id,
      text: `Booking ${b.reference} — ${b.itemTitle} (${b.status})`,
      time: b.createdAt,
    })),
    ...enquiries.slice(0, 3).map((e) => ({
      id: e.id,
      text: `Enquiry ${e.reference} from ${e.fullName} for ${e.destination}`,
      time: e.createdAt,
    })),
  ];

  return (
    <div className="space-y-8">
      <SEO title="Admin Overview" path="/admin" noIndex />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Operations Overview
          </h1>
          <p className="text-xs text-obsidian/65">
            Local demonstration metrics &amp; interactive charts — not live production telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="amber" tone="light">Demo Analytics</Badge>
          <select
            aria-label="Chart period"
            value={period}
            onChange={(e) => setPeriod(e.target.value as '6m' | '3m')}
            className="rounded-full border border-obsidian/15 bg-white px-4 py-1.5 text-xs"
          >
            <option value="6m">Last 6 Months (Jun–Nov)</option>
            <option value="3m">Last 3 Months (Sep–Nov)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl uppercase text-obsidian">
              Monthly Revenue Trend (Sample Data)
            </h2>
            <Link to="/admin/revenue" className="text-xs font-medium text-gold-deep hover:underline">
              Channel Breakdown →
            </Link>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                <Tooltip formatter={(val: number) => formatInrExact(val)} />
                <Bar dataKey="total" name="Sample Revenue" fill="#071016" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm lg:col-span-4">
          <h2 className="font-display text-xl uppercase text-obsidian">Recent Local Activity</h2>
          <ul className="mt-4 space-y-3">
            {activities.map((a) => (
              <li key={a.id} className="rounded-xl bg-soft-white p-3 text-xs">
                <p className="font-medium text-obsidian">{a.text}</p>
                <span className="mt-1 block font-mono text-[10px] text-obsidian/55">{a.time}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
