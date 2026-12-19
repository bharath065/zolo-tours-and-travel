import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookmarkCheck,
  Briefcase,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { Badge } from '@/components/ui/Badge';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/dashboard/bookings', label: 'My Bookings', icon: <Briefcase className="h-4 w-4" /> },
  { to: '/dashboard/wishlist', label: 'Saved Trips', icon: <BookmarkCheck className="h-4 w-4" /> },
  { to: '/dashboard/profile', label: 'Profile', icon: <User className="h-4 w-4" /> },
  { to: '/dashboard/support', label: 'Support', icon: <Headphones className="h-4 w-4" /> },
  { to: '/dashboard/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export const DashboardLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const displayName = user?.name || 'Aarav Sundaram (Demo)';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-ivory/10 bg-obsidian p-5 text-ivory">
      <div>
        <Link to="/" className="block border-b border-ivory/12 px-2 pb-5 leading-none">
          <span className="block font-serif text-xl font-medium tracking-[0.14em] text-ivory">
            ZOLO
          </span>
          <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-brass-light">
            Traveller Account
          </span>
        </Link>

        <nav className="mt-6 space-y-1" aria-label="Customer dashboard navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-terracotta-dark text-cream'
                    : 'text-slate-mist hover:bg-ivory/10 hover:text-ivory'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-2.5 border-t border-ivory/12 pt-4">
        <Link
          to="/"
          className="block rounded-md border border-ivory/18 px-3.5 py-2 text-center text-xs text-slate-mist transition-colors hover:border-ivory/45 hover:text-ivory"
        >
          ← Back to Public Site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[#4B2323]/75 px-3.5 py-2 text-xs font-medium text-[#F1BEBE] transition-colors hover:bg-[#5E2C2C]"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out (Demo)
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <aside className="hidden w-[256px] shrink-0 lg:block">{SidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-[256px]">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-ivory hover:bg-ivory/10"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/12 bg-cream/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open dashboard menu"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-ink/15 p-2 text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm font-medium text-stone">
              Welcome back, <strong className="text-ink">{displayName}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="amber" tone="light">
              Customer Demo Mode
            </Badge>
            <Link
              to="/dashboard/bookings"
              aria-label="Notifications"
              className="relative rounded-md border border-ink/12 p-2 text-stone hover:text-ink"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-terracotta-dark" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
