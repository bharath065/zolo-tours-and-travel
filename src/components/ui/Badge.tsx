import React from 'react';
import type { BookingStatus } from '@/types';

export interface BadgeProps {
  variant?: 'gold' | 'emerald' | 'amber' | 'rose' | 'slate' | 'ocean' | 'coral';
  tone?: 'dark' | 'light';
  className?: string;
  children: React.ReactNode;
}

const DARK_BADGE_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  gold: 'bg-brass/20 text-[#DFCCA0] border border-brass/40',
  coral: 'bg-terracotta/20 text-[#E7B198] border border-terracotta/40',
  emerald: 'bg-[#214536]/80 text-[#BCE0CE] border border-[#4E8A70]/45',
  amber: 'bg-[#4C3A1B]/80 text-[#ECD094] border border-[#A58A58]/45',
  rose: 'bg-[#4B2323]/80 text-[#F1BEBE] border border-[#B05C5C]/45',
  slate: 'bg-ivory/10 text-ivory/90 border border-ivory/18',
  ocean: 'bg-teal/65 text-ivory border border-ivory/18',
};

const LIGHT_BADGE_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  gold: 'bg-[#FDF6E3] text-[#7A5610] border border-[#E6B64F]/55',
  coral: 'bg-terracotta-soft text-[#7E432C] border border-terracotta/35',
  emerald: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border border-amber-200',
  rose: 'bg-rose-50 text-rose-800 border border-rose-200',
  slate: 'bg-surface-muted text-ink-secondary border border-hairline',
  ocean: 'bg-sky-50 text-sky-900 border border-sky-200',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'gold',
  tone = 'dark',
  className = '',
  children,
}) => {
  const styles = tone === 'light' ? LIGHT_BADGE_CLASSES[variant] : DARK_BADGE_CLASSES[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] tabular-nums ${styles} ${className}`}
    >
      {children}
    </span>
  );
};

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; variant: NonNullable<BadgeProps['variant']> }
> = {
  'pending-quote': { label: 'Pending Quote', variant: 'slate' },
  'awaiting-payment': { label: 'Awaiting Payment', variant: 'amber' },
  'payment-verified': { label: 'Payment Verified (Demo)', variant: 'emerald' },
  'booking-processing': { label: 'Processing (Demo)', variant: 'amber' },
  confirmed: { label: 'Confirmed (Demo)', variant: 'emerald' },
  completed: { label: 'Completed', variant: 'ocean' },
  cancelled: { label: 'Cancelled', variant: 'rose' },
  'cancellation-requested': { label: 'Cancellation Requested', variant: 'amber' },
  'refund-pending': { label: 'Refund Pending (Demo)', variant: 'amber' },
  'payment-failed': { label: 'Payment Failed (Demo)', variant: 'rose' },
  'supplier-failed': { label: 'Supplier Failed (Demo)', variant: 'rose' },
  'recovery-required': { label: 'Recovery Required', variant: 'rose' },
};

export const BookingStatusBadge: React.FC<{ status: BookingStatus; tone?: 'dark' | 'light' }> = ({
  status,
  tone = 'light',
}) => {
  const meta = BOOKING_STATUS_META[status] || { label: status, variant: 'slate' as const };
  return (
    <Badge variant={meta.variant} tone={tone}>
      {meta.label}
    </Badge>
  );
};
