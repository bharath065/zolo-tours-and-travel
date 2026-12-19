import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import { HERO_SLIDES } from '@/services/mock/destinations';
import { CloudOverlay } from './CloudOverlay';
import { SafeImage } from '@/components/ui/Feedback';

const AUTOPLAY_MS = 6500;

export const HeroSlideshow: React.FC = () => {
  const { t } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const dragStartX = useRef<number | null>(null);

  const total = HERO_SLIDES.length;
  const current = HERO_SLIDES[activeIndex];

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % total) + total) % total);
    },
    [total],
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (isPaused || isHoverPaused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, isHoverPaused, reduceMotion, total]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduceMotion) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseOffset({
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    }
  };

  const orderedCards = Array.from({ length: 4 }, (_, offset) => {
    const idx = (activeIndex + offset) % total;
    return { slide: HERO_SLIDES[idx], originalIndex: idx, offset };
  });

  const progressPct = ((activeIndex + 1) / total) * 100;

  return (
    <section
      aria-label="Featured travel destinations showcase"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        setMouseOffset({ x: 0, y: 0 });
        setIsHoverPaused(false);
      }}
      className="relative min-h-[84svh] w-full overflow-hidden bg-obsidian pt-[68px] focus:outline-none lg:min-h-[88svh]"
    >
      {/* Top hairline progress track */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[2px] bg-ivory/12">
        <motion.div
          key={`${activeIndex}-${isPaused || isHoverPaused}`}
          initial={{ transform: reduceMotion ? `scaleX(${progressPct / 100})` : 'scaleX(0)' }}
          animate={{
            transform:
              isPaused || isHoverPaused || reduceMotion
                ? `scaleX(${progressPct / 100})`
                : 'scaleX(1)',
          }}
          style={{ transformOrigin: '0% 50%' }}
          transition={{
            duration: isPaused || isHoverPaused || reduceMotion ? 0.25 : AUTOPLAY_MS / 1000,
            ease: 'linear',
          }}
          className="h-full w-full bg-terracotta"
        />
      </div>

      {/* Full-bleed destination photography */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, transform: 'scale(1.03)' }}
          animate={{ opacity: 1, transform: 'scale(1)' }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.15 : 0.75, ease: [0.23, 1, 0.32, 1] }}
          className="absolute inset-0 z-0"
        >
          <div
            className="h-full w-full transition-transform duration-300 ease-out"
            style={{
              transform: reduceMotion
                ? 'none'
                : `translate3d(${mouseOffset.x * -10}px, ${mouseOffset.y * -6}px, 0) scale(1.03)`,
            }}
          >
            <SafeImage
              src={current.image}
              alt={`${current.titleLine1} ${current.titleLine2} — ${current.country}`}
              loading="eager"
              className="h-full w-full object-cover object-center"
            />
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Calm editorial gradient veil for crisp legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(90deg, rgba(20,32,28,0.88) 0%, rgba(20,32,28,0.58) 46%, rgba(20,32,28,0.22) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-obsidian/90 via-transparent to-obsidian/45"
      />
      <CloudOverlay intensity="light" className="z-10" />

      {/* Main content */}
      <div className="relative z-20 mx-auto flex min-h-[calc(84svh-68px)] max-w-[1440px] flex-col justify-between px-4 pb-16 pt-10 sm:px-6 lg:min-h-[calc(88svh-68px)] lg:px-10 lg:pb-20 lg:pt-14">
        <div className="grid flex-1 grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Editorial destination typography */}
          <div
            className="lg:col-span-6 xl:col-span-6"
            style={{
              transform: reduceMotion
                ? 'none'
                : `translate3d(${mouseOffset.x * 5}px, ${mouseOffset.y * 3}px, 0)`,
              transition: 'transform 220ms ease-out',
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={reduceMotion ? false : { opacity: 0, transform: 'translateY(16px)' }}
                animate={{ opacity: 1, transform: 'translateY(0px)' }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-10px)' }}
                transition={{ duration: reduceMotion ? 0.15 : 0.48, ease: [0.23, 1, 0.32, 1] }}
              >
                <div className="mb-3.5 flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-brass-light" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brass-light">
                    {current.category}
                  </span>
                </div>

                <p className="flex items-center gap-1.5 text-sm font-medium text-ivory/90">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" aria-hidden="true" />
                  <span>{current.regionLabel}</span>
                </p>

                <h1 className="mt-3 font-poster text-[3.4rem] font-medium uppercase leading-[0.9] tracking-tight text-ivory sm:text-[5rem] xl:text-[6rem]">
                  <span className="block">{current.titleLine1}</span>
                  <span className="block text-ivory/92">{current.titleLine2}</span>
                </h1>

                <p className="mt-5 max-w-md text-sm leading-relaxed text-ivory/82 sm:text-[15px]">
                  {current.description}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <Link
                    to={`/destinations/${current.slug}`}
                    className="inline-flex items-center gap-2.5 rounded-md bg-terracotta-dark px-5 py-3 text-xs font-medium uppercase tracking-[0.1em] text-cream transition-colors hover:bg-[#8B4D33]"
                  >
                    <span>{t('hero.exploreDestination')}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  <Link
                    to={`/enquiry?destination=${encodeURIComponent(current.titleLine1)}`}
                    className="inline-flex items-center gap-2 rounded-md border border-ivory/35 bg-obsidian/40 px-5 py-3 text-xs font-medium uppercase tracking-[0.1em] text-ivory backdrop-blur-sm transition-colors hover:border-ivory hover:bg-ivory/10"
                  >
                    <Compass className="h-3.5 w-3.5 text-brass-light" aria-hidden="true" />
                    <span>{t('hero.planTrip')}</span>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Upcoming destination preview cards */}
          <div
            className="lg:col-span-6 xl:col-span-6"
            onMouseEnter={() => setIsHoverPaused(true)}
            onMouseLeave={() => setIsHoverPaused(false)}
            onFocus={() => setIsHoverPaused(true)}
            onBlur={() => setIsHoverPaused(false)}
            onPointerDown={(e) => {
              dragStartX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (dragStartX.current === null) return;
              const delta = e.clientX - dragStartX.current;
              dragStartX.current = null;
              if (delta < -45) goNext();
              else if (delta > 45) goPrev();
            }}
          >
            <div className="flex items-end gap-3.5 overflow-x-auto pb-2 pt-4 no-scrollbar sm:gap-4 lg:justify-end lg:overflow-visible">
              {orderedCards.map(({ slide, originalIndex, offset }) => {
                const isActive = offset === 0;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      goTo(originalIndex);
                      setIsPaused(true);
                    }}
                    aria-label={`Select destination ${slide.titleLine1} ${slide.titleLine2}, ${slide.country}`}
                    aria-pressed={isActive}
                    className={`group relative shrink-0 overflow-hidden rounded-lg text-left transition-[transform,opacity,border-color] duration-300 ease-out-editorial focus-visible:ring-2 focus-visible:ring-terracotta ${
                      isActive
                        ? 'h-[235px] w-[170px] border-2 border-ivory/85 shadow-card-3d sm:h-[285px] sm:w-[200px]'
                        : 'h-[205px] w-[142px] border border-ivory/22 opacity-80 hover:opacity-100 hover:border-ivory/55 sm:h-[245px] sm:w-[164px]'
                    }`}
                  >
                    <SafeImage
                      src={slide.cardImage}
                      alt={`${slide.titleLine1} ${slide.titleLine2}`}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out-editorial group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/20 to-transparent"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <span className="mb-1.5 block h-[1px] w-5 bg-brass-light transition-all duration-200 group-hover:w-8" />
                      <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-ivory/80">
                        {slide.country}
                      </span>
                      <span className="mt-0.5 block font-poster text-base font-medium uppercase leading-tight text-ivory sm:text-lg">
                        {slide.titleLine1} {slide.titleLine2}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom controls row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/12 pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous destination slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 bg-obsidian/45 text-ivory backdrop-blur-sm transition-colors hover:border-ivory hover:bg-ivory/15"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next destination slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 bg-obsidian/45 text-ivory backdrop-blur-sm transition-colors hover:border-ivory hover:bg-ivory/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume slideshow autoplay' : 'Pause slideshow autoplay'}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-ivory/22 bg-obsidian/45 px-3.5 text-xs text-ivory/90 backdrop-blur-sm transition-colors hover:border-ivory/50"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{isPaused ? 'Paused' : t('hero.autoplay')}</span>
            </button>
          </div>

          <div className="flex flex-1 items-center gap-4 sm:max-w-sm">
            <div className="h-[1.5px] flex-1 overflow-hidden bg-ivory/20">
              <div
                className="h-full bg-terracotta transition-[width] duration-300 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-baseline gap-1 font-mono text-ivory tabular-nums">
              <span className="text-xl font-medium">{String(activeIndex + 1).padStart(2, '0')}</span>
              <span className="text-xs text-ivory/60">/ {String(total).padStart(2, '0')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
