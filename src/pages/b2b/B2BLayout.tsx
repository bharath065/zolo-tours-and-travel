import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  LayoutDashboard,
  LogOut,
  Menu,
  Percent,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { Badge } from '@/components/ui/Badge';

const B2B_NAV = [
  { to: '/b2b', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, end: true },
  { to: '/b2b/bookings', label: 'Bookings', icon: <Briefcase className="h-4 w-4" /> },
  { to: '/b2b/markup', label: 'Markup & Pricing', icon: <Percent className="h-4 w-4" /> },
  { to: '/b2b/commissions', label: 'Commissions', icon: <BarChart3 className="h-4 w-4" /> },
  { to: '/b2b/sub-agents', label: 'Sub-Agents', icon: <Users className="h-4 w-4" /> },
  { to: '/b2b/settings', label: 'Settings', icon: <Settings className="h-4 w-4" /> },
];

export const B2BLayout: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);

  const agentName = user?.role === 'agent' ? user.name : 'Ravi Chandran (Agent Demo)';
  const agentId = user?.agentId || 'AGT-00142';

  const Sidebar = (
    <div className="flex h-full flex-col justify-between border-r border-ivory/10 bg-[#172A2E] p-5 text-ivory">
      <div>
        <Link to="/b2b" className="block border-b border-ivory/12 pb-5 leading-none">
          <span className="block font-serif text-xl font-medium tracking-[0.14em] text-ivory">
            ZOLO
          </span>
          <span className="mt-1 block font-mono text-[9px] uppercase tracking-[0.16em] text-brass-light">
            Agent Portal · B2B
          </span>
        </Link>

        <div className="mt-4 rounded-md border border-ivory/12 bg-obsidian/45 p-3 text-xs">
          <span className="block font-semibold text-ivory">{agentName}</span>
          <span className="mt-0.5 block font-mono text-[11px] text-brass-light tabular-nums">
            ID: {agentId}
          </span>
        </div>

        <nav className="mt-5 space-y-1" aria-label="B2B portal navigation">
          {B2B_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-ivory text-ink'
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
          className="block rounded-md border border-ivory/18 px-3 py-2 text-center text-xs text-slate-mist hover:border-ivory/45 hover:text-ivory"
        >
          ← Public Site
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/b2b/login');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[#4B2323]/75 px-3 py-2 text-xs font-medium text-[#F1BEBE] hover:bg-[#5E2C2C]"
        >
          <LogOut className="h-3.5 w-3.5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <aside className="hidden w-[256px] shrink-0 lg:block">{Sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-ink/60" onClick={() => setOpen(false)} />
          <aside className="relative z-10 w-[256px]">
            <button
              type="button"
              aria-label="Close B2B sidebar"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded-md p-1.5 text-ivory"
            >
              <X className="h-4 w-4" />
            </button>
            {Sidebar}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/12 bg-cream/95 px-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open B2B menu"
              onClick={() => setOpen(true)}
              className="rounded-md border border-ink/15 p-2 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-mono text-xs text-stone">
              Zolo tours &amp; travels Partner Desk ·{' '}
              <strong className="text-ink tabular-nums">{agentId}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Badge variant="amber" tone="light">
              B2B Demo Mode
            </Badge>
            <span
              className="rounded-md border border-ink/12 p-2 text-stone"
              title="Sample notifications"
            >
              <Bell className="h-4 w-4" />
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
