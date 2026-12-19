import React, { useId, useRef, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { formatReadableDate } from '@/utils/storage';

interface DatePickerProps {
  label: string;
  value: string;
  onChange: (isoDate: string) => void;
  minDate?: string;
  maxDate?: string;
  placeholder?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const DatePicker: React.FC<DatePickerProps> = ({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  placeholder = 'Select date',
}) => {
  const inputId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const initialCursor = value ? new Date(value) : minDate ? new Date(minDate) : new Date();
  const [viewYear, setViewYear] = useState(
    Number.isNaN(initialCursor.getTime()) ? new Date().getFullYear() : initialCursor.getFullYear(),
  );
  const [viewMonth, setViewMonth] = useState(
    Number.isNaN(initialCursor.getTime()) ? new Date().getMonth() : initialCursor.getMonth(),
  );

  const todayIso = toIsoDate(new Date());
  const effectiveMin = minDate || todayIso;

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <label
        htmlFor={inputId}
        className="mb-1.5 block font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-stone"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <button
          id={inputId}
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center gap-2 rounded-md border border-ink/16 bg-paper/55 py-2.5 pl-3 pr-8 text-left text-sm font-medium text-ink transition-colors hover:border-ink/35 focus:border-terracotta-dark focus:bg-cream focus:outline-none"
        >
          <CalendarIcon className="h-4 w-4 shrink-0 text-brass-dark" aria-hidden="true" />
          <span className={`truncate tabular-nums ${value ? 'text-ink' : 'font-normal text-stone/75'}`}>
            {value ? formatReadableDate(value) : placeholder}
          </span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
            className="absolute right-2 rounded-sm p-1 text-stone transition-colors hover:bg-ink/8 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-1.5 w-[288px] rounded-lg border border-ink/15 bg-cream p-4 text-ink shadow-editorial-lg">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="rounded-md p-1.5 text-stone transition-colors hover:bg-paper hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-serif text-sm font-medium text-ink">{monthLabel}</span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="rounded-md p-1.5 text-stone transition-colors hover:bg-paper hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-mono text-[10px] text-stone">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
            {Array.from({ length: firstDayOfMonth }).map((_, idx) => (
              <div key={`empty-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(
                day,
              ).padStart(2, '0')}`;
              const disabled =
                (effectiveMin && iso < effectiveMin) || (maxDate && iso > maxDate) || false;
              const selected = value === iso;
              const isToday = iso === todayIso;

              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs transition-colors ${
                    selected
                      ? 'bg-terracotta-dark font-semibold text-cream'
                      : disabled
                        ? 'cursor-not-allowed text-stone/35'
                        : isToday
                          ? 'border border-terracotta-dark/60 font-medium text-terracotta-dark hover:bg-terracotta-soft'
                          : 'text-ink hover:bg-paper'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-ink/10 pt-2.5 text-xs">
            <button
              type="button"
              onClick={() => {
                const target = effectiveMin > todayIso ? effectiveMin : todayIso;
                onChange(target);
                setOpen(false);
              }}
              className="font-medium text-terracotta-dark hover:underline"
            >
              Today / Earliest
            </button>
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(false);
              }}
              className="text-stone hover:text-ink"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
