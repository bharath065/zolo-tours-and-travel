import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'ink';
  size?: 'sm' | 'md' | 'lg';
  tone?: 'light' | 'dark';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
}

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs gap-1.5',
  md: 'px-5 py-2.5 text-sm gap-2',
  lg: 'px-6 py-3 text-sm gap-2.5',
};

function getVariantClasses(
  variant: NonNullable<ButtonProps['variant']>,
  tone: NonNullable<ButtonProps['tone']>,
): string {
  switch (variant) {
    case 'primary':
      // Deep terracotta passes WCAG AA (5.1:1) with white text on both light and dark surfaces.
      return 'bg-terracotta-dark text-white font-medium hover:bg-[#8B4D33] border border-terracotta-dark/90 shadow-sm hover:shadow-editorial';
    case 'ink':
      return 'bg-ink text-white font-medium hover:bg-midnight/90 border border-ink shadow-sm hover:shadow-editorial';
    case 'secondary':
      return tone === 'light'
        ? 'bg-white text-ink border border-hairline hover:border-gold hover:bg-surface font-medium shadow-sm'
        : 'bg-cinema-card text-ivory border border-ivory/18 hover:border-brass-light/60 hover:bg-forest font-medium';
    case 'outline':
      return tone === 'light'
        ? 'bg-transparent text-ink border border-hairline hover:border-gold hover:bg-surface font-medium'
        : 'bg-transparent text-ivory border border-ivory/35 hover:border-ivory hover:bg-ivory/10 font-medium';
    case 'ghost':
      return tone === 'light'
        ? 'bg-transparent text-ink-secondary hover:text-ink hover:bg-surface-muted font-medium'
        : 'bg-transparent text-ivory/85 hover:text-ivory hover:bg-ivory/10 font-medium';
    case 'danger':
      return 'bg-[#B91C1C] text-white hover:bg-[#991B1B] border border-[#B91C1C] font-medium';
  }
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      tone = 'dark',
      loading = false,
      icon,
      iconPosition = 'left',
      className = '',
      disabled,
      children,
      type = 'button',
      ...rest
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={`inline-flex items-center justify-center rounded-md tracking-[0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out-editorial hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${getVariantClasses(variant, tone)} ${SIZE_CLASSES[size]} ${className}`}
        {...rest}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
        )}
        {children && <span>{children}</span>}
        {!loading && icon && iconPosition === 'right' && (
          <span className="shrink-0">{icon}</span>
        )}
      </button>
    );
  },
);

Button.displayName = 'Button';
