import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Globe, Menu, Search, User } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { useUiStore } from '@/stores/ui';
import { CURRENCY_CONFIG } from '@/utils/currency';
import type { CurrencyCode, LanguageCode } from '@/types';

const DESTINATION_DROPDOWN = [
  { label: 'Domestic India', to: '/packages/domestic' },
  { label: 'International Holidays', to: '/packages/international' },
  { label: 'Asia', to: '/destinations/Asia' },
  { label: 'Europe', to: '/destinations/Europe' },
  { label: 'Middle East', to: '/destinations/Middle East' },
  { label: 'Africa', to: '/destinations/Africa' },
  { label: 'Americas', to: '/destinations/North America' },
  { label: 'Oceania', to: '/destinations/Oceania' },
];

const PACKAGE_DROPDOWN = [
  { label: 'Honeymoon', to: '/packages/honeymoon' },
  { label: 'Family', to: '/packages/family' },
  { label: 'Cruise', to: '/packages/cruise' },
  { label: 'Educational', to: '/packages/educational' },
  { label: 'Spiritual', to: '/packages/spiritual' },
  { label: 'Luxury', to: '/packages/luxury' },
  { label: 'Corporate & MICE', to: '/packages/corporate' },
  { label: 'Destination Wedding', to: '/packages/wedding' },
  { label: 'Europe', to: '/packages/europe' },
  { label: 'Customised', to: '/packages/customised' },
];

const SERVICES_DROPDOWN = [
  { label: 'Flights', to: '/search?type=flights' },
  { label: 'Hotels', to: '/search?type=hotels' },
  { label: 'Trains', to: '/search?type=trains' },
  { label: 'Buses', to: '/search?type=buses' },
  { label: 'Cruises', to: '/search?type=cruises' },
  { label: 'Visa Assistance', to: '/visa' },
  { label: 'Forex & Currency', to: '/forex' },
  { label: 'Travel Insurance', to: '/services#insurance' },
];

const ABOUT_DROPDOWN = [
  { label: 'About Us', to: '/about' },
  { label: 'Travel Journal', to: '/blog' },
  { label: 'Contact Us', to: '/contact' },
  { label: 'FAQ', to: '/faq' },
];

const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'ml', label: 'മലയാളം (Malayalam)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
];

export const Header: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { currency, setCurrency, language, setLanguage, setMobileMenuOpen } = useUiStore();

  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  const isHomepage = location.pathname === '/';
  // Translucent dark header over homepage hero; calm opaque warm-paper header everywhere else & on scroll.
  const isLightHeader = scrolled || !isHomepage;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, []);

  const accountTarget = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'agent'
        ? '/b2b'
        : '/dashboard'
    : '/auth/login';

  const headerClasses = isLightHeader
    ? 'bg-white/95 text-ink border-b border-hairline backdrop-blur-md shadow-[0_2px_16px_-8px_rgba(15,23,42,0.08)]'
    : 'bg-gradient-to-b from-obsidian/75 via-obsidian/35 to-transparent text-ivory border-b border-ivory/10';

  const navLinkClass = (isActive: boolean) =>
    `relative py-1.5 text-[12px] font-medium tracking-[0.04em] transition-colors ${
      isLightHeader
        ? isActive
          ? 'text-terracotta-dark'
          : 'text-ink/80 hover:text-ink'
        : isActive
          ? 'text-ivory'
          : 'text-ivory/82 hover:text-ivory'
    }`;

  const controlSurface = isLightHeader
    ? 'border-hairline bg-surface text-ink hover:border-gold/70 hover:bg-surface-muted'
    : 'border-ivory/22 bg-obsidian/45 text-ivory hover:border-ivory/50';

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,border-color] duration-250 ease-out-editorial ${headerClasses}`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Refined text-based brand lockup */}
        <Link to="/" className="group flex flex-col leading-none shrink-0" aria-label="Zolo tours & travels home">
          <span className="font-serif text-[21px] font-medium tracking-[0.14em]">
            {t('brand.name')}
          </span>
          <span
            className={`mt-0.5 text-[10px] font-medium tracking-[0.08em] ${
              isLightHeader ? 'text-stone' : 'text-ivory/75'
            }`}
          >
            {t('brand.subtitle')}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 xl:flex">
          <NavLink to="/" end className={({ isActive }) => navLinkClass(isActive)}>
            {({ isActive }) => (
              <>
                {t('nav.home')}
                {isActive && (
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] ${
                      isLightHeader ? 'bg-terracotta-dark' : 'bg-ivory'
                    }`}
                  />
                )}
              </>
            )}
          </NavLink>

          {[
            { id: 'destinations', label: t('nav.destinations'), to: '/destinations', items: DESTINATION_DROPDOWN },
            { id: 'packages', label: t('nav.packages'), to: '/packages', items: PACKAGE_DROPDOWN },
            { id: 'services', label: t('nav.services'), to: '/services', items: SERVICES_DROPDOWN },
          ].map((group) => {
            const isOpen = openMenu === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => setOpenMenu(group.id)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <div className="flex items-center">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onClick={() => navigate(group.to)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setOpenMenu(group.id);
                      }
                    }}
                    className={`inline-flex items-center gap-1 py-1.5 text-[12px] font-medium tracking-[0.04em] transition-colors ${
                      isLightHeader
                        ? 'text-ink/80 hover:text-ink'
                        : 'text-ivory/82 hover:text-ivory'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 opacity-100' : 'opacity-65'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-2">
                    <div
                      role="menu"
                      className="w-56 rounded-lg border border-hairline bg-white p-1.5 text-ink shadow-editorial-lg"
                    >
                      <Link
                        to={group.to}
                        role="menuitem"
                        className="mb-1 block border-b border-hairline px-3 py-2 text-[11px] font-mono uppercase tracking-[0.12em] text-terracotta-dark hover:bg-surface"
                      >
                        All {group.label} →
                      </Link>
                      {group.items.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          role="menuitem"
                          className="block rounded-md px-3 py-2 text-[13px] text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <NavLink to="/group-tours" className={({ isActive }) => navLinkClass(isActive)}>
            {t('nav.groupTours')}
          </NavLink>

          <NavLink to="/offers" className={({ isActive }) => navLinkClass(isActive)}>
            {t('nav.offers')}
          </NavLink>

          <div
            className="relative"
            onMouseEnter={() => setOpenMenu('about')}
            onMouseLeave={() => setOpenMenu(null)}
          >
            <button
              type="button"
              aria-expanded={openMenu === 'about'}
              aria-haspopup="menu"
              onClick={() => navigate('/about')}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setOpenMenu('about');
                }
              }}
              className={`inline-flex items-center gap-1 py-1.5 text-[12px] font-medium tracking-[0.04em] transition-colors ${
                isLightHeader ? 'text-ink/80 hover:text-ink' : 'text-ivory/82 hover:text-ivory'
              }`}
            >
              <span>{t('nav.about')}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  openMenu === 'about' ? 'rotate-180 opacity-100' : 'opacity-65'
                }`}
                aria-hidden="true"
              />
            </button>
            {openMenu === 'about' && (
              <div className="absolute right-0 top-full pt-2">
                <div
                  role="menu"
                  className="w-48 rounded-lg border border-hairline bg-white p-1.5 text-ink shadow-editorial-lg"
                >
                  {ABOUT_DROPDOWN.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className="block rounded-md px-3 py-2 text-[13px] text-ink/85 transition-colors hover:bg-paper hover:text-ink"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Utility Controls */}
        <div className="flex items-center gap-2">
          <Link
            to="/search?type=flights"
            aria-label={t('nav.search')}
            className={`rounded-md p-2 transition-colors ${
              isLightHeader
                ? 'text-ink/80 hover:bg-ink/5 hover:text-ink'
                : 'text-ivory/85 hover:bg-ivory/10 hover:text-ivory'
            }`}
          >
            <Search className="h-4 w-4" />
          </Link>

          <div className="relative hidden md:block">
            <label htmlFor="header-lang" className="sr-only">
              Select language
            </label>
            <div className={`flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs transition-colors ${controlSurface}`}>
              <Globe className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
              <select
                id="header-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="cursor-pointer bg-transparent text-xs font-medium focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-cream text-ink">
                    {l.code.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="relative hidden sm:block">
            <label htmlFor="header-currency" className="sr-only">
              Select currency
            </label>
            <select
              id="header-currency"
              title="Illustrative currency conversion rates"
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
              className={`cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-medium focus:outline-none transition-colors ${controlSurface}`}
            >
              {Object.values(CURRENCY_CONFIG).map((c) => (
                <option key={c.code} value={c.code} className="bg-cream text-ink">
                  {c.code} {c.symbol.trim()}
                </option>
              ))}
            </select>
          </div>

          <Link
            to={accountTarget}
            aria-label={user ? t('nav.dashboard') : t('nav.account')}
            className={`hidden items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors sm:inline-flex ${controlSurface}`}
          >
            <User className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
            <span className="max-w-[92px] truncate">
              {user ? user.name.split(' ')[0] : t('nav.account')}
            </span>
          </Link>

          <Link
            to="/enquiry"
            className="hidden items-center rounded-md bg-terracotta-dark px-4 py-2 text-xs font-medium tracking-[0.03em] text-cream transition-colors hover:bg-[#8B4D33] lg:inline-flex"
          >
            {t('nav.planTrip')}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className={`rounded-md border p-2 transition-colors xl:hidden ${controlSurface}`}
          >
            <Menu className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
