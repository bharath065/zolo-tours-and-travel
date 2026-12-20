import React, { useId, useMemo, useRef, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { SUGGESTED_LOCATIONS } from '@/services/mock/search';

interface LocationAutocompleteProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  id?: string;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  label,
  value,
  onChange,
  placeholder = 'City or destination',
  id,
}) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const listboxId = `${inputId}-listbox`;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q) return SUGGESTED_LOCATIONS.slice(0, 6);
    const prefix = SUGGESTED_LOCATIONS.filter((loc) => loc.toLowerCase().startsWith(q));
    const contains = SUGGESTED_LOCATIONS.filter(
      (loc) => !loc.toLowerCase().startsWith(q) && loc.toLowerCase().includes(q),
    );
    return [...prefix, ...contains].slice(0, 6);
  }, [value]);

  const selectSuggestion = (loc: string) => {
    onChange(loc);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }
    if (!open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, suggestions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      selectSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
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
        <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-brass-dark" aria-hidden="true" />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full rounded-md border border-hairline bg-surface py-2.5 pl-9 pr-8 text-sm font-medium text-ink placeholder:font-normal placeholder:text-stone/75 transition-colors hover:border-gold focus:border-gold-dark focus:bg-white focus:outline-none"
        />
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setOpen(true);
            }}
            aria-label={`Clear ${label}`}
            className="absolute right-2 rounded-sm p-1 text-stone transition-colors hover:bg-ink/8 hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && suggestions.length > 0 && (
        <ul
          id={listboxId}
          role="listbox"
          data-lenis-prevent
          className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-60 overflow-y-auto rounded-lg border border-hairline bg-white p-1 shadow-editorial-lg"
        >
          {suggestions.map((loc, idx) => (
            <li
              key={loc}
              id={`${listboxId}-${idx}`}
              role="option"
              aria-selected={idx === activeIndex}
              onMouseDown={(e) => {
                e.preventDefault();
                selectSuggestion(loc);
              }}
              className={`flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
                idx === activeIndex
                  ? 'bg-ink text-paper font-medium'
                  : 'text-ink/85 hover:bg-paper hover:text-ink'
              }`}
            >
              <MapPin className="h-3.5 w-3.5 shrink-0 opacity-65" aria-hidden="true" />
              <span>{loc}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
