import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowUp } from 'lucide-react';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-ivory/12 bg-obsidian text-slate-mist">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10">
        {/* Top Brand & Dispatch Row */}
        <div className="grid grid-cols-1 gap-10 border-b border-ivory/12 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link to="/" className="inline-block leading-none">
              <span className="block font-serif text-3xl font-medium tracking-[0.12em] text-ivory">
                ZOLO
              </span>
              <span className="mt-1 block text-xs tracking-[0.1em] text-brass-light">
                tours &amp; travels
              </span>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-mist/90">
              Curated domestic and international holidays, multi-modal travel search, visa dossier support, and bespoke trip planning from India.
            </p>
            <p className="mt-5 text-xs leading-relaxed text-muted-grey">
              Verified office address, phone number, and official email will be published here once supplied by the client. Use the{' '}
              <Link to="/enquiry" className="text-ivory underline underline-offset-4 hover:text-brass-light">
                enquiry form
              </Link>{' '}
              for demo trip requests.
            </p>
          </div>

          <div className="lg:col-span-7 lg:pl-12">
            <div className="rounded-lg border border-ivory/12 bg-midnight p-6 sm:p-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-brass-light">
                Seasonal Dispatch · Demo Preview
              </p>
              <h3 className="mt-2 font-serif text-2xl font-medium text-ivory">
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
                  className="flex-1 rounded-md border border-ivory/18 bg-obsidian px-4 py-2.5 text-sm text-ivory placeholder:text-muted-grey focus:border-brass-light focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-md bg-terracotta-dark px-6 py-2.5 text-xs font-medium tracking-wide text-cream transition-colors hover:bg-[#8B4D33]"
                >
                  Subscribe
                </button>
              </form>
              {subscribed && (
                <p className="mt-2.5 text-xs text-[#BCE0CE]">
                  Demo feedback: subscription validated locally (no external email service connected).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Route Columns */}
        <div className="grid grid-cols-2 gap-8 py-12 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
              Destinations
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/packages/domestic" className="transition-colors hover:text-ivory">India (Domestic)</Link></li>
              <li><Link to="/destinations/Asia" className="transition-colors hover:text-ivory">Asia</Link></li>
              <li><Link to="/destinations/Europe" className="transition-colors hover:text-ivory">Europe</Link></li>
              <li><Link to="/destinations/Middle East" className="transition-colors hover:text-ivory">Middle East</Link></li>
              <li><Link to="/destinations/Africa" className="transition-colors hover:text-ivory">Africa</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
              Packages
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/packages/honeymoon" className="transition-colors hover:text-ivory">Honeymoon</Link></li>
              <li><Link to="/packages/family" className="transition-colors hover:text-ivory">Family</Link></li>
              <li><Link to="/group-tours" className="transition-colors hover:text-ivory">Group Tours</Link></li>
              <li><Link to="/packages/corporate" className="transition-colors hover:text-ivory">Corporate</Link></li>
              <li><Link to="/packages/cruise" className="transition-colors hover:text-ivory">Cruise</Link></li>
              <li><Link to="/packages/luxury" className="transition-colors hover:text-ivory">Luxury</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
              Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/search?type=flights" className="transition-colors hover:text-ivory">Flights</Link></li>
              <li><Link to="/search?type=hotels" className="transition-colors hover:text-ivory">Hotels</Link></li>
              <li><Link to="/visa" className="transition-colors hover:text-ivory">Visa Assistance</Link></li>
              <li><Link to="/forex" className="transition-colors hover:text-ivory">Forex &amp; Currency</Link></li>
              <li><Link to="/services" className="transition-colors hover:text-ivory">All Services</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
              Company
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/about" className="transition-colors hover:text-ivory">About Us</Link></li>
              <li><Link to="/blog" className="transition-colors hover:text-ivory">Travel Journal</Link></li>
              <li><Link to="/offers" className="transition-colors hover:text-ivory">Offers</Link></li>
              <li><Link to="/contact" className="transition-colors hover:text-ivory">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
              Support
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/faq" className="transition-colors hover:text-ivory">FAQ</Link></li>
              <li><Link to="/privacy-policy" className="transition-colors hover:text-ivory">Privacy Policy</Link></li>
              <li><Link to="/terms" className="transition-colors hover:text-ivory">Terms of Use</Link></li>
              <li><Link to="/cancellation-policy" className="transition-colors hover:text-ivory">Cancellation Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.14em] text-brass-light">
              Portals (Demo)
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/dashboard" className="transition-colors hover:text-ivory">Customer Account</Link></li>
              <li><Link to="/b2b/login" className="transition-colors hover:text-ivory">B2B Agent Portal</Link></li>
              <li><Link to="/admin" className="transition-colors hover:text-ivory">Admin Portal</Link></li>
              <li>
                <Link to="/enquiry" className="text-brass-light underline underline-offset-4 hover:text-ivory">
                  Plan Your Trip
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Demo Disclaimer */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-ivory/12 pt-8 text-xs text-muted-grey md:flex-row md:items-center">
          <div>
            <p className="text-slate-mist">
              © {new Date().getFullYear()} Zolo tours &amp; travels. All rights reserved.
            </p>
            <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-muted-grey">
              Frontend Demonstration Prototype: Sample packages, illustrative currency and forex rates, simulated bookings, and demo portal states are stored locally in your browser. No live supplier or payment transactions occur.
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-ivory/18 bg-midnight px-4 py-2 text-xs text-ivory transition-colors hover:border-brass-light hover:text-brass-light"
          >
            <span>Back to top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
