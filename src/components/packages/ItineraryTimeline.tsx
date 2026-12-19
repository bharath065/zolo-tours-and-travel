import React from 'react';
import { Coffee, Hotel, MapPin, Utensils } from 'lucide-react';
import type { ItineraryDay } from '@/types';
import { Accordion, type AccordionItem } from '@/components/ui/Interactive';

export const ItineraryTimeline: React.FC<{ days: ItineraryDay[] }> = ({ days }) => {
  const items: AccordionItem[] = days.map((day) => ({
    id: `day-${day.day}`,
    title: (
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center justify-center rounded-sm border border-ink/15 bg-paper px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-terracotta-dark tabular-nums">
          Day {String(day.day).padStart(2, '0')}
        </span>
        <span className="font-serif text-lg font-medium tracking-tight text-ink">
          {day.title}
        </span>
      </div>
    ),
    subtitle: (
      <span className="inline-flex items-center gap-1.5 text-stone">
        <MapPin className="h-3 w-3 text-brass-dark" aria-hidden="true" />
        {day.destination}
      </span>
    ),
    content: (
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-ink/80">{day.description}</p>

        {day.activities.length > 0 && (
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-brass-dark">
              Highlights &amp; Activities
            </span>
            <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {day.activities.map((act) => (
                <li key={act} className="flex items-start gap-2.5 text-xs text-ink/85">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta-dark" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap gap-5 border-t border-ink/10 pt-3.5 text-xs text-stone">
          <span className="inline-flex items-center gap-1.5">
            <Utensils className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" />
            Meals: {day.meals.length > 0 ? day.meals.join(', ') : 'At leisure'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Hotel className="h-3.5 w-3.5 text-brass-dark" aria-hidden="true" />
            Stay: {day.accommodation}
          </span>
        </div>

        {day.notes && (
          <div className="flex items-start gap-2.5 rounded-md border border-ink/10 bg-paper p-3 text-xs text-ink/80">
            <Coffee className="h-4 w-4 shrink-0 text-brass-dark" aria-hidden="true" />
            <span>{day.notes}</span>
          </div>
        )}
      </div>
    ),
  }));

  return <Accordion items={items} allowMultiple defaultOpenIds={['day-1']} theme="light" />;
};
