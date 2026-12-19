import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ADMIN_REVENUE_SERIES } from '@/services/mock/portalData';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { formatInrExact } from '@/utils/currency';

const CHANNEL_TOTALS = [
  { name: 'Website (B2C)', value: 72300000, color: '#E6B64F' },
  { name: 'B2B Partner Portal', value: 42100000, color: '#071016' },
  { name: 'Phone / Walk-in', value: 16850000, color: '#172832' },
];

const CATEGORY_MIX = [
  { category: 'International', revenue: 61400000 },
  { category: 'Domestic', revenue: 34200000 },
  { category: 'Honeymoon', revenue: 21500000 },
  { category: 'Group Tours', revenue: 14150000 },
];

export const AdminRevenue: React.FC = () => {
  const [range, setRange] = useState<'6m' | 'q3' | 'recent'>('6m');

  const series = useMemo(() => {
    if (range === 'q3') return ADMIN_REVENUE_SERIES.slice(1, 4);
    if (range === 'recent') return ADMIN_REVENUE_SERIES.slice(-2);
    return ADMIN_REVENUE_SERIES;
  }, [range]);

  const ytdTotal = series.reduce((acc, s) => acc + s.total, 0);

  return (
    <div className="space-y-8">
      <SEO title="Admin Revenue Analytics" path="/admin/revenue" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Revenue Analytics
          </h1>
          <p className="text-xs text-obsidian/65">
            Illustrative demonstration reporting across sales channels &amp; holiday categories.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="amber" tone="light">Demo Financial Figures</Badge>
          <select
            aria-label="Filter revenue window"
            value={range}
            onChange={(e) => setRange(e.target.value as '6m' | 'q3' | 'recent')}
            className="rounded-full border border-obsidian/15 bg-white px-4 py-2 text-xs"
          >
            <option value="6m">Jun – Nov (6 Months)</option>
            <option value="q3">Jul – Sep (Q3)</option>
            <option value="recent">Oct – Nov (Latest 2M)</option>
          </select>
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Period Revenue (Demo)</span>
          <div className="mt-2 font-display text-3xl font-bold text-obsidian">{formatInrExact(ytdTotal)}</div>
        </div>
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Sample Booking Count</span>
          <div className="mt-2 font-display text-3xl font-bold text-obsidian">1,247</div>
        </div>
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Average Order Value (Sample)</span>
          <div className="mt-2 font-display text-3xl font-bold text-gold-deep">₹1,05,250</div>
        </div>
        <div className="rounded-2xl border border-obsidian/10 bg-white p-5">
          <span className="text-xs text-obsidian/60">Conversion Rate (Sample)</span>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-700">4.8%</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="mb-4 font-display text-xl uppercase text-obsidian">
            Monthly Channel Mix (Sample)
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${Math.round(v / 100000)}L`} />
                <Tooltip formatter={(val: number) => formatInrExact(val)} />
                <Bar dataKey="website" name="Website" stackId="a" fill="#E6B64F" />
                <Bar dataKey="b2b" name="B2B" stackId="a" fill="#071016" />
                <Bar dataKey="walkin" name="Phone/Walk-in" stackId="a" fill="#475569" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="mb-4 font-display text-xl uppercase text-obsidian">
            Channel Share (Sample)
          </h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={CHANNEL_TOTALS} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85}>
                  {CHANNEL_TOTALS.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => formatInrExact(val)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1.5 text-xs">
            {CHANNEL_TOTALS.map((c) => (
              <div key={c.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  {c.name}
                </span>
                <span className="font-mono font-semibold">{formatInrExact(c.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-display text-xl uppercase text-obsidian">
          Revenue by Category (Sample)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {CATEGORY_MIX.map((cat) => (
            <div key={cat.category} className="rounded-2xl bg-soft-white p-4">
              <span className="text-xs font-medium text-obsidian/70">{cat.category}</span>
              <div className="mt-2 font-display text-2xl font-bold text-obsidian">
                {formatInrExact(cat.revenue)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
