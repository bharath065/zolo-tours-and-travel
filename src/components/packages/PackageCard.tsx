import React from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowUpRight, Clock, Heart, MapPin } from 'lucide-react';
import type { TravelPackage } from '@/types';
import { useWishlistStore } from '@/stores/wishlist';
import { Badge } from '@/components/ui/Badge';
import { PriceDisplay, StarRating } from '@/components/ui/DisplayUtils';
import { SafeImage } from '@/components/ui/Feedback';

export const PackageCard: React.FC<{
  pkg: TravelPackage;
  variant?: 'default' | 'feature';
}> = ({ pkg, variant = 'default' }) => {
  const { savedIds, toggle } = useWishlistStore();
  const isSaved = savedIds.includes(pkg.id);

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggle(pkg.id);
    toast.success(
      added ? `Saved "${pkg.title}" to wishlist` : `Removed "${pkg.title}" from wishlist`,
    );
  };

  return (
    <article
      className={`group card-hover-lift flex h-full flex-col overflow-hidden rounded-lg border border-hairline bg-white shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] hover:border-gold/70 hover:shadow-editorial ${
        variant === 'feature' ? 'md:flex-row' : ''
      }`}
    >
      <Link
        to={`/packages/${pkg.slug}`}
        className={`flex flex-1 flex-col ${variant === 'feature' ? 'md:flex-row' : ''}`}
      >
        {/* Image Frame */}
        <div
          className={`relative overflow-hidden bg-surface-muted ${
            variant === 'feature'
              ? 'aspect-[16/10] w-full md:aspect-auto md:w-[54%]'
              : 'aspect-[4/3] w-full'
          }`}
        >
          <SafeImage
            src={pkg.coverImage}
            alt={`${pkg.title} — ${pkg.destination}, ${pkg.country}`}
            className="h-full w-full object-cover transition-transform duration-500 ease-out-editorial group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-obsidian/55 to-transparent" />

          {/* Category + Trending Tags */}
          <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
            <Badge variant="slate" tone="light" className="bg-white/94 backdrop-blur-sm">
              {pkg.category}
            </Badge>
            {pkg.trending && (
              <Badge variant="coral" tone="light" className="bg-white/94 backdrop-blur-sm">
                Trending
              </Badge>
            )}
          </div>

          {/* Wishlist Toggle */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label={isSaved ? `Remove ${pkg.title} from wishlist` : `Save ${pkg.title} to wishlist`}
            aria-pressed={isSaved}
            className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              isSaved
                ? 'border-terracotta-dark bg-terracotta-dark text-cream'
                : 'border-ivory/40 bg-obsidian/50 text-ivory hover:border-ivory hover:bg-obsidian/75'
            }`}
          >
            <Heart className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>

          {/* Duration Label */}
          <div className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-sm bg-obsidian/75 px-2.5 py-1 font-mono text-[10px] text-ivory backdrop-blur-sm">
            <Clock className="h-3 w-3 text-brass-light" aria-hidden="true" />
            <span>{pkg.durationLabel}</span>
          </div>
        </div>

        {/* Body */}
        <div
          className={`flex flex-1 flex-col justify-between p-5 ${
            variant === 'feature' ? 'sm:p-7 md:w-[46%]' : ''
          }`}
        >
          <div>
            <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-stone">
              <MapPin className="h-3 w-3 text-terracotta-dark" aria-hidden="true" />
              <span>
                {pkg.destination} · {pkg.country}
              </span>
            </p>

            <h3
              className={`mt-2 font-serif font-medium leading-[1.2] tracking-tight text-ink transition-colors group-hover:text-terracotta-dark ${
                variant === 'feature' ? 'text-2xl sm:text-3xl' : 'text-[21px]'
              }`}
            >
              {pkg.title}
            </h3>

            {variant === 'feature' && (
              <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone">
                {pkg.overview}
              </p>
            )}

            <div className="mt-3">
              <StarRating rating={pkg.rating} reviewCount={pkg.reviewCount} tone="light" />
            </div>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3 border-t border-hairline pt-4">
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-stone">
                From
              </span>
              <PriceDisplay
                amountInr={pkg.priceInr}
                suffix="/ person"
                showIllustrativeNote
                className="font-mono text-lg font-semibold text-ink"
              />
            </div>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-ink transition-colors group-hover:text-terracotta-dark">
              <span>Details</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
};
