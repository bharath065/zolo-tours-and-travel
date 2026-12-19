import React, { useEffect, useState } from 'react';
import { Compass, X } from 'lucide-react';
import { Button } from './Button';

export const LoadingScreen: React.FC<{ message?: string }> = ({
  message = 'Preparing your itinerary view...',
}) => (
  <div className="flex min-h-[65vh] flex-col items-center justify-center bg-paper px-6 text-center text-ink">
    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-ink/20 bg-cream">
      <Compass className="h-5 w-5 animate-spin text-brass-dark" style={{ animationDuration: '5s' }} />
    </div>
    <p className="mt-5 font-serif text-lg tracking-tight text-ink">
      Zolo <span className="text-stone">tours &amp; travels</span>
    </p>
    <p className="mt-1.5 text-sm text-stone">{message}</p>
  </div>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'dark' | 'light';
}> = ({ icon, title, description, actionLabel, onAction, tone = 'light' }) => (
  <div
    className={`flex flex-col items-center justify-center rounded-lg border px-6 py-14 text-center ${
      tone === 'light'
        ? 'border-ink/14 bg-cream text-ink'
        : 'border-ivory/14 bg-midnight text-ivory'
    }`}
  >
    {icon && (
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-md border ${
          tone === 'light'
            ? 'border-ink/12 bg-paper text-brass-dark'
            : 'border-ivory/15 bg-cinema-card text-brass-light'
        }`}
      >
        {icon}
      </div>
    )}
    <h3 className="font-serif text-2xl font-medium tracking-tight">{title}</h3>
    <p className={`mt-2 max-w-md text-sm ${tone === 'light' ? 'text-stone' : 'text-slate-mist'}`}>
      {description}
    </p>
    {actionLabel && onAction && (
      <Button className="mt-6" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}> = ({ open, onClose, title, children, maxWidthClass = 'max-w-xl' }) => {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`relative max-h-[90vh] w-full overflow-y-auto rounded-lg border border-ink/15 bg-cream p-6 text-ink shadow-editorial-lg ${maxWidthClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4 border-b border-ink/12 pb-3.5">
          <h3 className="font-serif text-xl font-medium tracking-tight text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-md p-2 text-stone transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export const SafeImage: React.FC<
  React.ImgHTMLAttributes<HTMLImageElement> & { fallbackLabel?: string }
> = ({ src, alt, className = '', fallbackLabel, ...rest }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-forest via-midnight to-obsidian p-4 text-center ${className}`}
        role="img"
        aria-label={alt || fallbackLabel || 'Destination visual'}
      >
        <Compass className="h-7 w-7 text-brass-light/70" aria-hidden="true" />
        {(fallbackLabel || alt) && (
          <span className="mt-2 font-serif text-sm text-ivory/80">
            {fallbackLabel || alt}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
      {...rest}
    />
  );
};
