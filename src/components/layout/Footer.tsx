import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '@/components/motion/SmoothScrollProvider';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { scrollToTop } = useSmoothScroll();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    toast.success('Demo newsletter preview recorded — no mailing list email sent.');
  };

  const handleBackToTop = () => {
    scrollToTop(false);
  };

  return (
    <footer className="border-t border-hairline bg-surface text-ink-secondary">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        {/* Top Brand & Dispatch Row */}
        <div className="grid grid-cols-1 gap-10 border-b border-hairline pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-block leading-none">
              <span className="block font-serif text-3xl font-medium tracking-[0.12em] text-ink">
                ZOLO
              </span>
              <span className="mt-1 block text-xs tracking-[0.1em] text-gold-deep">
                tours &amp; travels
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-secondary">
              Curated domestic and international holidays, multi-modal travel search, visa dossier support, and bespoke trip planning from India.
            </p>
            <p className="mt-5 text-xs leading-relaxed text-stone">
              Verified office address, phone number, and official email will be published here once supplied by the client. Use the{' '}
              <Link to="/enquiry" className="text-ink underline underline-offset-4 transition-colors hover:text-gold-deep">
                enquiry form
              </Link>{' '}
              for demo trip requests.
            </p>
          </div>

          <div className="lg:col-span-7 lg:pl-12">
            <div className="rounded-lg border border-hairline bg-white p-6 shadow-editorial sm:p-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-gold-deep">
                Seasonal Dispatch · Demo Preview
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-ink">
                Notes on seasonal routes &amp; departure windows
              </h3>
              <form onSubmit={handleSubscribe} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <label htmlFor="footer-newsletter" className="sr-only">
                  Email address for newsletter
                </label>
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-md border border-hairline bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-stone transition-colors focus:border-gold-dark focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-md bg-terracotta-dark px-6 py-2.5 text-xs font-medium tracking-wide text-white transition-colors hover:bg-[#8B4D33]"
                >
                  Subscribe
                </button>
              </form>
              {subscribed && (
                <p className="mt-2.5 text-xs text-emerald-700">
                  Demo feedback: subscription validated locally (no external email service connected).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Route Columns */}
        <div className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep">
              Destinations
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/packages/domestic" className="transition-colors hover:text-ink">India (Domestic)</Link></li>
              <li><Link to="/destinations/Asia" className="transition-colors hover:text-ink">Asia</Link></li>
              <li><Link to="/destinations/Europe" className="transition-colors hover:text-ink">Europe</Link></li>
              <li><Link to="/destinations/Middle East" className="transition-colors hover:text-ink">Middle East</Link></li>
              <li><Link to="/destinations/Africa" className="transition-colors hover:text-ink">Africa</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep">
              Packages
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/packages/honeymoon" className="transition-colors hover:text-ink">Honeymoon</Link></li>
              <li><Link to="/packages/family" className="transition-colors hover:text-ink">Family</Link></li>
              <li><Link to="/group-tours" className="transition-colors hover:text-ink">Group Tours</Link></li>
              <li><Link to="/packages/corporate" className="transition-colors hover:text-ink">Corporate</Link></li>
              <li><Link to="/packages/cruise" className="transition-colors hover:text-ink">Cruise</Link></li>
              <li><Link to="/packages/luxury" className="transition-colors hover:text-ink">Luxury</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep">
              Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/search?type=flights" className="transition-colors hover:text-ink">Flights</Link></li>
              <li><Link to="/search?type=hotels" className="transition-colors hover:text-ink">Hotels</Link></li>
              <li><Link to="/visa" className="transition-colors hover:text-ink">Visa Assistance</Link></li>
              <li><Link to="/forex" className="transition-colors hover:text-ink">Forex &amp; Currency</Link></li>
              <li><Link to="/services" className="transition-colors hover:text-ink">All Services</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="transition-colors hover:text-ink">About Us</Link></li>
              <li><Link to="/blog" className="transition-colors hover:text-ink">Travel Journal</Link></li>
              <li><Link to="/offers" className="transition-colors hover:text-ink">Offers</Link></li>
              <li><Link to="/contact" className="transition-colors hover:text-ink">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep">
              Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/faq" className="transition-colors hover:text-ink">FAQ</Link></li>
              <li><Link to="/privacy-policy" className="transition-colors hover:text-ink">Privacy Policy</Link></li>
              <li><Link to="/terms" className="transition-colors hover:text-ink">Terms of Use</Link></li>
              <li><Link to="/cancellation-policy" className="transition-colors hover:text-ink">Cancellation Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep">
              Portals (Demo)
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/dashboard" className="transition-colors hover:text-ink">Customer Account</Link></li>
              <li><Link to="/b2b/login" className="transition-colors hover:text-ink">B2B Agent Portal</Link></li>
              <li><Link to="/admin" className="transition-colors hover:text-ink">Admin Portal</Link></li>
              <li>
                <Link to="/enquiry" className="text-gold-deep underline underline-offset-4 transition-colors hover:text-ink">
                  Plan Your Trip
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Demo Disclaimer */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 text-xs text-stone md:flex-row md:items-center">
          <div>
            <p className="font-medium text-ink">
              © {new Date().getFullYear()} Zolo tours &amp; travels. All rights reserved.
            </p>
            <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-stone">
              Frontend Demonstration Prototype: Sample packages, illustrative currency and forex rates, simulated bookings, and demo portal states are stored locally in your browser. No live supplier or payment transactions occur.
            </p>
          </div>
          <button
            type="button"
            onClick={handleBackToTop}
            aria-label="Back to top"
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-hairline bg-white px-4 py-2 text-xs font-medium text-ink shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:text-gold-deep"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
