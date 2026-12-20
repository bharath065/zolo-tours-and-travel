import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftRight, Bell, CreditCard, Globe2, Send } from 'lucide-react';
import { MOCK_FOREX_RATES } from '@/services/mock/visaForex';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

const FOREX_SERVICES = [
  {
    icon: <CreditCard className="h-5 w-5" />,
    title: 'Multi-Currency Travel Cards',
    desc: 'Load up to 15 currencies with predictable demo rate locking for overseas hotel & dining swipes.',
  },
  {
    icon: <Globe2 className="h-5 w-5" />,
    title: 'Foreign Currency Notes',
    desc: 'Doorstep-ready travel cash guidance in USD, EUR, GBP, AED, SGD, THB, and more.',
  },
  {
    icon: <Send className="h-5 w-5" />,
    title: 'International Wire Transfers',
    desc: 'Remittance support guidance for overseas education, family support, and holiday bookings.',
  },
  {
    icon: <Bell className="h-5 w-5" />,
    title: 'Rate Alert Desk',
    desc: 'Submit your target currency brief via enquiry to be notified of indicative desk availability.',
  },
];

export const ForexPage: React.FC = () => {
  const [amount, setAmount] = useState<string>('10000');
  const [fromCode, setFromCode] = useState<string>('INR');
  const [toCode, setToCode] = useState<string>('USD');

  const currencyOptions = useMemo(
    () => [
      { code: 'INR', name: 'Indian Rupee', symbol: '₹', buyRateInr: 1, sellRateInr: 1 },
      ...MOCK_FOREX_RATES,
    ],
    [],
  );

  const convertedValue = useMemo(() => {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) return 0;
    const fromRate = currencyOptions.find((c) => c.code === fromCode)?.sellRateInr || 1;
    const toRate = currencyOptions.find((c) => c.code === toCode)?.sellRateInr || 1;
    return (num * fromRate) / toRate;
  }, [amount, fromCode, toCode, currencyOptions]);

  const effectiveUnitRate = useMemo(() => {
    const fromRate = currencyOptions.find((c) => c.code === fromCode)?.sellRateInr || 1;
    const toRate = currencyOptions.find((c) => c.code === toCode)?.sellRateInr || 1;
    return fromRate / toRate;
  }, [fromCode, toCode, currencyOptions]);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Forex & Currency Converter" path="/forex" />

      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="border-b border-ink/12 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
            Illustrative Currency Desk
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
            Forex &amp; Currency Converter
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone">
            All buy and sell rates shown below are illustrative frontend demonstration figures—not live authorised-dealer or mid-market exchange quotes.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Calculator */}
          <div className="rounded-lg border border-ink/16 bg-cream p-6 sm:p-8 lg:col-span-5">
            <Badge variant="gold" tone="light">
              Demo Calculator · Sell Rate Basis
            </Badge>
            <h2 className="mt-3 font-serif text-2xl font-medium text-ink">Currency Converter</h2>

            <div className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="fx-amount"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                >
                  Amount
                </label>
                <input
                  id="fx-amount"
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-md border border-ink/16 bg-paper px-4 py-3 font-mono text-lg font-medium text-ink tabular-nums focus:border-terracotta-dark focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-11 items-end gap-2">
                <div className="col-span-5">
                  <label
                    htmlFor="fx-from"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                  >
                    From
                  </label>
                  <select
                    id="fx-from"
                    value={fromCode}
                    onChange={(e) => setFromCode(e.target.value)}
                    className="w-full rounded-md border border-ink/16 bg-paper px-2.5 py-2.5 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
                  >
                    {currencyOptions.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1 flex justify-center pb-0.5">
                  <button
                    type="button"
                    onClick={handleSwap}
                    aria-label="Swap currencies"
                    className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/18 bg-paper text-ink transition-colors hover:border-terracotta-dark hover:text-terracotta-dark"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="col-span-5">
                  <label
                    htmlFor="fx-to"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-stone"
                  >
                    To
                  </label>
                  <select
                    id="fx-to"
                    value={toCode}
                    onChange={(e) => setToCode(e.target.value)}
                    className="w-full rounded-md border border-ink/16 bg-paper px-2.5 py-2.5 text-sm text-ink focus:border-terracotta-dark focus:outline-none"
                  >
                    {currencyOptions.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-lg border border-gold/45 bg-surface p-5 text-ink shadow-sm">
                <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                  Illustrative Converted Amount
                </span>
                <div className="mt-1.5 font-mono text-3xl font-semibold text-gold-deep tabular-nums sm:text-4xl">
                  {convertedValue.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  {toCode}
                </div>
                <p className="mt-2 font-mono text-[11px] text-ink-secondary tabular-nums">
                  1 {fromCode} ≈ {effectiveUnitRate.toFixed(4)} {toCode} (Illustrative demo rate)
                </p>
              </div>

              <Link
                to={`/enquiry?destination=${encodeURIComponent(`Forex (${toCode})`)}`}
                className="block"
              >
                <Button className="w-full" size="lg">
                  Enquire Now
                </Button>
              </Link>
            </div>
          </div>

          {/* Quote Table */}
          <div className="rounded-xl border border-hairline bg-white p-6 shadow-editorial sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-2xl font-medium text-ink">
                Illustrative Exchange Table (INR)
              </h2>
              <Badge variant="amber" tone="light">
                Demo Reference Rates Only
              </Badge>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-ink/14 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
                    <th className="py-3 pr-4">Currency</th>
                    <th className="py-3 pr-4">Code</th>
                    <th className="py-3 pr-4 text-right">Illustrative Buy (₹)</th>
                    <th className="py-3 text-right">Illustrative Sell (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/10 tabular-nums">
                  {MOCK_FOREX_RATES.map((rate) => (
                    <tr key={rate.code} className="hover:bg-paper/60">
                      <td className="py-3 pr-4 font-medium text-ink">{rate.name}</td>
                      <td className="py-3 pr-4 font-mono text-xs font-medium text-terracotta-dark">
                        {rate.code}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-stone">
                        ₹{rate.buyRateInr}
                      </td>
                      <td className="py-3 text-right font-mono font-medium text-ink">
                        ₹{rate.sellRateInr}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 4 Forex Services */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FOREX_SERVICES.map((svc) => (
            <div key={svc.title} className="rounded-lg border border-ink/12 bg-cream p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-md border border-ink/12 bg-paper text-terracotta-dark">
                {svc.icon}
              </div>
              <h3 className="mt-4 font-serif text-xl font-medium text-ink">{svc.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-stone">{svc.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
