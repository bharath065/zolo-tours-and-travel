import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Briefcase, Compass, MapPin, MessageSquare } from 'lucide-react';
import { useBookingsStore } from '@/stores/bookings';
import { useWishlistStore } from '@/stores/wishlist';
import { useCatalogStore } from '@/stores/catalog';
import { SEO } from '@/components/common/SEO';
import { Badge, BookingStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

export const DashboardOverview: React.FC = () => {
  const bookings = useBookingsStore((s) => s.bookings);
  const savedIds = useWishlistStore((s) => s.savedIds);
  const enquiries = useCatalogStore((s) => s.enquiries);

  const upcomingTrips = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'awaiting-payment' || b.status === 'recovery-required',
  );
  const nextTrip = upcomingTrips[0];

  return (
    <div className="space-y-8">
      <SEO title="Customer Dashboard Overview" path="/dashboard" noIndex />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Your Travel Overview
          </h1>
          <p className="text-xs text-obsidian/65">
            Metrics below reflect your local browser bookings, saved wishlist, and demo enquiries.
          </p>
        </div>
        <Link to="/packages">
          <Button icon={<Compass className="h-4 w-4" />}>Browse New Holidays</Button>
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Active / Upcoming Trips',
            val: String(upcomingTrips.length),
            icon: <Briefcase className="h-5 w-5" />,
            note: 'From local demo bookings',
          },
          {
            label: 'Saved Packages',
            val: String(savedIds.length),
            icon: <Bookmark className="h-5 w-5" />,
            note: 'Persisted in saes-wishlist',
          },
          {
            label: 'Visited Destinations (Demo)',
            val: '4',
            icon: <MapPin className="h-5 w-5" />,
            note: 'Illustrative traveller stat',
          },
          {
            label: 'Local Enquiries',
            val: String(enquiries.length),
            icon: <MessageSquare className="h-5 w-5" />,
            note: 'Shared demo enquiry log',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-obsidian/10 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between text-gold-deep">
              <span className="text-xs font-medium text-obsidian/70">{kpi.label}</span>
              {kpi.icon}
            </div>
            <div className="mt-3 font-display text-4xl font-bold text-obsidian">{kpi.val}</div>
            <p className="mt-1 text-[11px] text-obsidian/55">{kpi.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Upcoming Trip Card */}
        <div className="rounded-3xl border border-hairline bg-white p-6 text-ink shadow-editorial lg:col-span-7">
          <div className="flex items-center justify-between">
            <Badge variant="gold" tone="light">Featured Local Booking</Badge>
            {nextTrip && <BookingStatusBadge status={nextTrip.status} tone="light" />}
          </div>

          {nextTrip ? (
            <div className="mt-5">
              <p className="font-mono text-xs text-gold-deep">{nextTrip.reference}</p>
              <h2 className="mt-1 font-display text-3xl uppercase text-ink">
                {nextTrip.itemTitle}
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                {nextTrip.route} • {formatReadableDate(nextTrip.travelDate)} •{' '}
                {nextTrip.passengerCount} Traveller(s)
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
                <div>
                  <span className="block text-[10px] font-tech text-stone">Demo Total</span>
                  <span className="font-display text-2xl font-bold text-ink">
                    {formatInrExact(nextTrip.totalPayableInr)}
                  </span>
                </div>
                <Link to="/dashboard/bookings">
                  <Button size="sm" icon={<ArrowRight className="h-3.5 w-3.5" />} iconPosition="right">
                    Manage Booking &amp; PDFs
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-stone">No active bookings in local storage yet.</p>
          )}
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="rounded-3xl border border-obsidian/10 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="font-display text-xl uppercase text-obsidian">Quick Actions</h2>
          <div className="mt-4 grid grid-cols-1 gap-2.5 text-sm">
            <Link
              to="/dashboard/bookings"
              className="flex items-center justify-between rounded-xl border border-obsidian/10 px-4 py-3 hover:border-gold hover:bg-soft-white"
            >
              <span>Download Tickets &amp; Invoices (PDF)</span>
              <ArrowRight className="h-4 w-4 text-gold-deep" />
            </Link>
            <Link
              to="/dashboard/wishlist"
              className="flex items-center justify-between rounded-xl border border-obsidian/10 px-4 py-3 hover:border-gold hover:bg-soft-white"
            >
              <span>View Saved Trips ({savedIds.length})</span>
              <ArrowRight className="h-4 w-4 text-gold-deep" />
            </Link>
            <Link
              to="/enquiry"
              className="flex items-center justify-between rounded-xl border border-obsidian/10 px-4 py-3 hover:border-gold hover:bg-soft-white"
            >
              <span>Plan a New Custom Holiday</span>
              <ArrowRight className="h-4 w-4 text-gold-deep" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
