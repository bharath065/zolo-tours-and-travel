import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Copy, Tag, XCircle } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SafeImage } from '@/components/ui/Feedback';
import { formatInrExact } from '@/utils/currency';
import { formatReadableDate } from '@/utils/storage';

const SAMPLE_PACKAGE_PRICE = 85000;

export const OffersPage: React.FC = () => {
  const offers = useCatalogStore((s) => s.offers);
  const [couponInput, setCouponInput] = useState('');
  const [appliedResult, setAppliedResult] = useState<{
    valid: boolean;
    message: string;
    discountInr: number;
  } | null>(null);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      toast.error('Enter a demo coupon code first.');
      return;
    }
    const found = offers.find((o) => o.code.toUpperCase() === code);
    if (!found) {
      setAppliedResult({
        valid: false,
        message: `Coupon "${code}" was not found in our active sample campaigns.`,
        discountInr: 0,
      });
      return;
    }
    const todayIso = new Date().toISOString().split('T')[0];
    if (!found.active || found.validUntil < todayIso) {
      setAppliedResult({
        valid: false,
        message: `Campaign "${found.code}" is currently inactive or expired.`,
        discountInr: 0,
      });
      return;
    }

    const discount =
      found.discountType === 'percent'
        ? Math.round((SAMPLE_PACKAGE_PRICE * found.discountValue) / 100)
        : found.discountValue;

    setAppliedResult({
      valid: true,
      message: `Applied ${found.code} (${found.title}) — ${found.discountLabel}`,
      discountInr: discount,
    });
    toast.success(`Demo coupon ${found.code} validated!`);
  };

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Offers & Promotions (Sample)" path="/offers" />

      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-ink/12 pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
              Sample Promotional Campaigns
            </p>
            <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
              Offers &amp; Travel Privileges
            </h1>
            <p className="mt-3 max-w-2xl text-sm text-stone">
              All campaigns use future-relative demonstration dates and local promo validation—no live discount engine is connected.
            </p>
          </div>
          <Badge variant="amber" tone="light">
            Sample Campaigns · Demo
          </Badge>
        </div>

        {/* Demo Coupon Validator */}
        <div className="mt-10 grid grid-cols-1 gap-6 rounded-lg border border-ink/16 bg-cream p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-terracotta-dark">
              Frontend Coupon Demonstration
            </p>
            <h2 className="mt-1 font-serif text-3xl font-medium text-ink">
              Test a Sample Promo Code
            </h2>
            <p className="mt-1 text-xs text-stone">
              Try <code className="font-mono font-medium text-ink">EARLYBIRD15</code>,{' '}
              <code className="font-mono font-medium text-ink">HONEYMOON</code>,{' '}
              <code className="font-mono font-medium text-ink">GROUP6</code>, or{' '}
              <code className="font-mono font-medium text-ink">WEEKEND</code>.
            </p>

            <form onSubmit={handleApplyCoupon} className="mt-5 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Enter promo code (e.g. EARLYBIRD15)"
                aria-label="Demo coupon code"
                className="flex-1 rounded-md border border-ink/18 bg-paper px-4 py-2.5 font-mono text-sm uppercase text-ink focus:border-terracotta-dark focus:outline-none"
              />
              <Button type="submit" size="lg">
                Validate Coupon (Demo)
              </Button>
            </form>

            {appliedResult && (
              <div
                className={`mt-4 flex items-center gap-2.5 rounded-md border p-3.5 text-xs ${
                  appliedResult.valid
                    ? 'border-[#263E36]/25 bg-[#E6EFEA] text-[#1F4A36]'
                    : 'border-[#8F2D2D]/25 bg-[#F4E7E6] text-[#7D2B2B]'
                }`}
              >
                {appliedResult.valid ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0" />
                )}
                <span>{appliedResult.message}</span>
              </div>
            )}
          </div>

          <div className="rounded-md border border-ink/12 bg-paper p-5 lg:col-span-5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
              Indicative Demo Price Summary
            </span>
            <div className="mt-3 space-y-2.5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-stone">Sample Holiday Base Value</span>
                <span className="font-mono font-medium text-ink">
                  {formatInrExact(SAMPLE_PACKAGE_PRICE)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone">Indicative Demo Savings</span>
                <span className="font-mono font-medium text-[#1F4A36]">
                  -{formatInrExact(appliedResult?.discountInr || 0)}
                </span>
              </div>
              <div className="flex justify-between border-t border-ink/14 pt-2.5 font-semibold">
                <span className="text-ink">Illustrative Net Total</span>
                <span className="font-mono text-terracotta-dark">
                  {formatInrExact(Math.max(0, SAMPLE_PACKAGE_PRICE - (appliedResult?.discountInr || 0)))}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Campaigns */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="overflow-hidden rounded-lg border border-ink/14 bg-cream"
            >
              <div className="relative h-52 w-full">
                <SafeImage
                  src={offer.image}
                  alt={offer.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-4 top-4 flex gap-2">
                  <Badge variant="gold" tone="light" className="bg-cream/92 backdrop-blur-sm">
                    {offer.category}
                  </Badge>
                  <Badge
                    variant={offer.active ? 'emerald' : 'slate'}
                    tone="light"
                    className="bg-cream/92 backdrop-blur-sm"
                  >
                    {offer.active ? 'Demo Active' : 'Paused'}
                  </Badge>
                </div>
              </div>

              <div className="p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-serif text-2xl font-medium text-ink">{offer.title}</h2>
                  <span className="text-sm font-semibold text-terracotta-dark">
                    {offer.discountLabel}
                  </span>
                </div>

                <p className="mt-2 text-sm text-stone">{offer.description}</p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-ink/12 bg-paper px-4 py-3">
                  <div>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                      Promo Code
                    </span>
                    <span className="font-mono text-lg font-semibold text-ink">{offer.code}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCouponInput(offer.code);
                      navigator.clipboard?.writeText(offer.code);
                      toast.success(`Copied ${offer.code} into validator`);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-ink/18 bg-cream px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
                  >
                    <Copy className="h-3.5 w-3.5" /> Use Code
                  </button>
                </div>

                <p className="mt-3 text-xs text-stone tabular-nums">
                  Demo validity until{' '}
                  <strong className="text-ink">{formatReadableDate(offer.validUntil)}</strong>
                </p>

                <ul className="mt-3 space-y-1 text-xs text-stone">
                  {offer.terms.map((t) => (
                    <li key={t}>• {t}</li>
                  ))}
                </ul>

                <div className="mt-5">
                  <Link to="/packages">
                    <Button variant="outline" tone="light" size="sm" icon={<Tag className="h-3.5 w-3.5" />}>
                      Explore Applicable Packages
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
