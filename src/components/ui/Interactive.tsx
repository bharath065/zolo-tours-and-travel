import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export interface TabOption {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export const Tabs: React.FC<{
  tabs: TabOption[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'underline';
  tone?: 'dark' | 'light';
  className?: string;
}> = ({ tabs, activeId, onChange, variant = 'pill', tone = 'dark', className = '' }) => {
  return (
    <div
      role="tablist"
      className={`flex flex-wrap items-center gap-2 ${
        variant === 'underline'
          ? `border-b ${tone === 'light' ? 'border-ink/12' : 'border-ivory/12'} pb-0.5`
          : ''
      } ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        const pillClass =
          tone === 'light'
            ? active
              ? 'bg-ink text-paper border border-ink'
              : 'bg-cream text-ink/80 border border-ink/14 hover:border-ink/35 hover:text-ink'
            : active
              ? 'bg-ivory text-ink border border-ivory'
              : 'bg-midnight/70 text-ivory/80 border border-ivory/14 hover:border-ivory/35 hover:text-ivory';

        const underlineClass =
          tone === 'light'
            ? active
              ? 'text-ink'
              : 'text-stone hover:text-ink'
            : active
              ? 'text-ivory'
              : 'text-ivory/75 hover:text-ivory';

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={
              variant === 'pill'
                ? `inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-150 ${pillClass}`
                : `relative inline-flex items-center gap-2 px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${underlineClass}`
            }
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                  active
                    ? tone === 'light'
                      ? 'bg-paper/20 text-paper'
                      : 'bg-ink/15 text-ink'
                    : tone === 'light'
                      ? 'bg-ink/6 text-stone'
                      : 'bg-ivory/10 text-ivory/75'
                }`}
              >
                {tab.count}
              </span>
            )}
            {variant === 'underline' && active && (
              <span className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-terracotta-dark" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  content: React.ReactNode;
}

export const Accordion: React.FC<{
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
  className?: string;
  theme?: 'dark' | 'light';
}> = ({ items, allowMultiple = true, defaultOpenIds = [], className = '', theme = 'light' }) => {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);
  const reduceMotion = useReducedMotion();

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (exists) return prev.filter((item) => item !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  const containerCls =
    theme === 'light'
      ? 'border border-hairline bg-white text-ink shadow-[0_2px_10px_-6px_rgba(15,23,42,0.05)] hover:border-gold/60'
      : 'border border-ivory/12 bg-midnight/80 text-ivory';

  return (
    <div className={`space-y-3 ${className}`}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div key={item.id} className={`overflow-hidden rounded-lg transition-colors ${containerCls}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => toggle(item.id)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <div className="min-w-0 flex-1">
                <div className="font-medium leading-snug">{item.title}</div>
                {item.subtitle && (
                  <div
                    className={`mt-1 text-xs ${
                      theme === 'light' ? 'text-stone' : 'text-ivory/75'
                    }`}
                  >
                    {item.subtitle}
                  </div>
                )}
              </div>
              <ChevronDown
                className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-terracotta-dark' : 'opacity-60'
                }`}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.23, 1, 0.32, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={`border-t px-5 py-4 text-sm leading-relaxed ${
                      theme === 'light'
                        ? 'border-hairline text-ink-secondary'
                        : 'border-ivory/10 text-ivory/80'
                    }`}
                  >
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};
