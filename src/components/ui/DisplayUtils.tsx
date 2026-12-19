import React from 'react';
import { Star } from 'lucide-react';
import { useUiStore } from '@/stores/ui';
import { formatCurrency } from '@/utils/currency';

export const PriceDisplay: React.FC<{
  amountInr: number;
  suffix?: string;
  className?: string;
  showIllustrativeNote?: boolean;
}> = ({ amountInr, suffix, className = '', showIllustrativeNote = false }) => {
  const currency = useUiStore((s) => s.currency);
  const formatted = formatCurrency(amountInr, currency);

  return (
    <span className={`inline-flex items-baseline gap-1.5 tabular-nums ${className}`}>
      <span>{formatted}</span>
      {suffix && <span className="font-sans text-xs font-normal opacity-70">{suffix}</span>}
      {showIllustrativeNote && currency !== 'INR' && (
        <span
          className="font-mono text-[10px] uppercase tracking-wider text-brass-dark"
          title="Illustrative conversion rate"
        >
          est.
        </span>
      )}
    </span>
  );
};

export const StarRating: React.FC<{
  rating: number;
  reviewCount?: number;
  size?: 'sm' | 'md';
  tone?: 'dark' | 'light';
}> = ({ rating, reviewCount, size = 'sm', tone = 'dark' }) => {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.4;

  const emptyClass = tone === 'light' ? 'text-ink/20' : 'text-ivory/25';
  const textClass = tone === 'light' ? 'text-ink' : 'text-ivory';
  const mutedClass = tone === 'light' ? 'text-stone' : 'text-slate-mist';
  const starActive = tone === 'light' ? 'fill-[#8F6D34] text-[#8F6D34]' : 'fill-brass-light text-brass-light';

  return (
    <div className="inline-flex items-center gap-1.5 tabular-nums">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating} out of 5`}>
        {[0, 1, 2, 3, 4].map((idx) => {
          const filled = idx < fullStars;
          const partial = idx === fullStars && hasHalf;
          return (
            <Star
              key={idx}
              className={`${iconClass} ${
                filled
                  ? starActive
                  : partial
                    ? `${starActive} opacity-65`
                    : emptyClass
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>
      <span className={`text-xs font-semibold ${textClass}`}>{rating.toFixed(1)}</span>
      {typeof reviewCount === 'number' && (
        <span className={`text-xs ${mutedClass}`}>({reviewCount})</span>
      )}
    </div>
  );
};
