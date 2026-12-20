import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ChevronDown, Search, User, X } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { useSmoothScroll } from '@/components/motion/SmoothScrollProvider';
import { CURRENCY_CONFIG } from '@/utils/currency';
import type { CurrencyCode, LanguageCode } from '@/types';

const PACKAGE_CATS = [
  { label: 'Domestic India', to: '/packages/domestic' },
  { label: 'International', to: '/packages/international' },
  { label: 'Honeymoon', to: '/packages/honeymoon' },
  { label: 'Family', to: '/packages/family' },
  { label: 'Cruise', to: '/packages/cruise' },
  { label: 'Luxury', to: '/packages/luxury' },
  { label: 'Spiritual', to: '/packages/spiritual' },
  { label: 'Europe', to: '/packages/europe' },
];

export const MobileDrawer: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const {
    mobileMenuOpen,
    setMobileMenuOpen,
    currency,
    setCurrency,
    language,
    setLanguage,
  } = useUiStore();

  const [expandPackages, setExpandPackages] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const { stop, start } = useSmoothScroll();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search, setMobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        if (backdropRef.current) {
          gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' });
        }
        if (drawerRef.current) {
          gsap.fromTo(
            drawerRef.current,
            { x: 40, opacity: 0.92 },
            { x: 0, opacity: 1, duration: 0.34, ease: 'power3.out', clearProps: 'transform' },
          );
        }
      }
    });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      ctx.revert();
      start();
    };
  }, [mobileMenuOpen, setMobileMenuOpen, stop, start]);

  if (!mobileMenuOpen) return null;

  const accountTarget = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'agent'
        ? '/b2b'
        : '/dashboard'
    : '/auth/login';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end xl:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation menu"
    >
      <div
        ref={backdropRef}
        className="fixed inset-0 bg-obsidian/40 backdrop-blur-sm"
        onClick={() => setMobileMenuOpen(false)}
      />

      <aside
        ref={drawerRef}
        data-lenis-prevent
        className="relative z-10 flex h-full w-[310px] max-w-[90vw] flex-col overflow-y-auto border-l border-hairline bg-white p-5 text-ink shadow-editorial-lg"
      >
        <div className="flex items-center justify-between border-b border-ink/12 pb-4">
          <Link to="/" className="leading-none">
            <span className="block font-serif text-xl font-medium tracking-[0.14em] text-ink">
              ZOLO
            </span>
            <span className="mt-0.5 block text-[10px] font-medium tracking-[0.08em] text-stone">
              tours &amp; travels
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-2 text-stone transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="mt-4 flex-1 divide-y divide-ink/8" aria-label="Mobile navigation">
          {[
            { label: t('nav.home'), to: '/' },
            { label: t('nav.destinations'), to: '/destinations' },
            { label: t('nav.groupTours'), to: '/group-tours' },
            { label: t('nav.services'), to: '/services' },
            { label: 'Visa Assistance', to: '/visa' },
            { label: 'Forex & Currency', to: '/forex' },
            { label: t('nav.offers'), to: '/offers' },
            { label: t('nav.about'), to: '/about' },
            { label: 'Travel Journal', to: '/blog' },
            { label: 'Contact', to: '/contact' },
            { label: 'FAQ', to: '/faq' },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="block py-3 text-sm font-medium text-ink/90 transition-colors hover:text-terracotta-dark"
            >
              {item.label}
            </Link>
          ))}

          <div className="py-2">
            <button
              type="button"
              aria-expanded={expandPackages}
              onClick={() => setExpandPackages((v) => !v)}
              className="flex w-full items-center justify-between py-1.5 text-sm font-medium text-ink"
            >
              <span>{t('nav.packages')}</span>
              <ChevronDown
                className={`h-4 w-4 text-stone transition-transform ${expandPackages ? 'rotate-180 text-terracotta-dark' : ''}`}
              />
            </button>
            {expandPackages && (
              <div className="mt-2 space-y-1.5 border-l border-ink/15 pl-3.5">
                <Link to="/packages" className="block py-1 text-xs font-medium text-terracotta-dark">
                  All Packages
                </Link>
                {PACKAGE_CATS.map((c) => (
                  <Link
                    key={c.to}
                    to={c.to}
                    className="block py-1 text-xs text-stone hover:text-ink"
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/search?type=flights"
            className="flex items-center gap-2 py-3 text-sm font-medium text-ink/90 hover:text-terracotta-dark"
          >
            <Search className="h-4 w-4 text-terracotta-dark" />
            <span>Search Flights, Hotels &amp; More</span>
          </Link>
        </nav>

        <div className="mt-6 space-y-3 border-t border-ink/12 pt-5">
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label htmlFor="mobile-lang" className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-stone">
                Language
              </label>
              <select
                id="mobile-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="w-full rounded-md border border-ink/15 bg-paper px-2.5 py-2 text-xs text-ink"
              >
                <option value="en">English</option>
                <option value="ta">Tamil</option>
                <option value="hi">Hindi</option>
                <option value="ml">Malayalam</option>
                <option value="te">Telugu</option>
              </select>
            </div>
            <div>
              <label htmlFor="mobile-currency" className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-stone">
                Currency (Est.)
              </label>
              <select
                id="mobile-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full rounded-md border border-ink/15 bg-paper px-2.5 py-2 font-mono text-xs text-ink"
              >
                {Object.keys(CURRENCY_CONFIG).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Link
            to={accountTarget}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-ink/20 py-2.5 text-xs font-medium text-ink transition-colors hover:border-ink hover:bg-ink/5"
          >
            <User className="h-4 w-4 opacity-75" />
            <span>{user ? `${user.name.split(' ')[0]} — Portal` : 'Demo Login / Account'}</span>
          </Link>

          <Link
            to="/enquiry"
            className="flex w-full items-center justify-center rounded-md bg-terracotta-dark py-3 text-xs font-medium tracking-wide text-cream hover:bg-[#8B4D33]"
          >
            {t('nav.planTrip')}
          </Link>
        </div>
      </aside>
    </div>
  );
};
