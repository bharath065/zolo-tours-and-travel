import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface SmoothScrollOptions {
  immediate?: boolean;
  duration?: number;
  offset?: number;
}

interface SmoothScrollContextValue {
  scrollTo: (
    target: number | string | HTMLElement,
    options?: SmoothScrollOptions,
  ) => void;
  scrollToTop: (immediate?: boolean) => void;
  stop: () => void;
  start: () => void;
  refreshScrollTrigger: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: (target, options) => {
    if (typeof window === 'undefined') return;
    if (typeof target === 'number') {
      window.scrollTo({
        top: target,
        behavior: options?.immediate ? 'auto' : 'smooth',
      });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      if (el) {
        el.scrollIntoView({ behavior: options?.immediate ? 'auto' : 'smooth' });
      }
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: options?.immediate ? 'auto' : 'smooth' });
    }
  },
  scrollToTop: (immediate = false) => {
    if (typeof window === 'undefined') return;
    window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
  },
  stop: () => {},
  start: () => {},
  refreshScrollTrigger: () => {
    if (typeof window !== 'undefined') {
      ScrollTrigger.refresh();
    }
  },
});

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafCallback: ((time: number) => void) | null = null;

    const destroyLenis = () => {
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
        rafCallback = null;
      }
      if (lenisRef.current) {
        lenisRef.current.off('scroll', ScrollTrigger.update);
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const initLenis = () => {
      destroyLenis();
      if (mq.matches) return;

      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.35,
        infinite: false,
        syncTouch: false,
        // Keep nested scrollable menus, modals, and drawers native
        prevent: (node) =>
          Boolean(
            node.closest('[data-lenis-prevent]') ||
              node.closest('[role="dialog"]') ||
              node.closest('[role="listbox"]'),
          ),
      });

      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    };

    initLenis();

    const handleMotionChange = () => {
      initLenis();
      ScrollTrigger.refresh();
    };

    mq.addEventListener('change', handleMotionChange);

    // Handle hash / in-page anchor links smoothly through Lenis
    const handleAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const el = document.querySelector(href) as HTMLElement | null;
      if (!el) return;
      event.preventDefault();
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -84, duration: 0.95 });
      } else {
        el.scrollIntoView({ behavior: mq.matches ? 'auto' : 'smooth' });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      mq.removeEventListener('change', handleMotionChange);
      destroyLenis();
    };
  }, []);

  const scrollTo = useCallback(
    (target: number | string | HTMLElement, options?: SmoothScrollOptions) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          immediate: options?.immediate ?? false,
          duration: options?.duration,
          offset: options?.offset,
        });
        return;
      }

      if (typeof window === 'undefined') return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior: ScrollBehavior = options?.immediate || prefersReduced ? 'auto' : 'smooth';

      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior });
      } else {
        const el =
          typeof target === 'string'
            ? (document.querySelector(target) as HTMLElement | null)
            : target;
        if (el) {
          const top =
            el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
          window.scrollTo({ top, behavior });
        }
      }
    },
    [],
  );

  const scrollToTop = useCallback(
    (immediate = false) => {
      scrollTo(0, { immediate, duration: 0.9 });
    },
    [scrollTo],
  );

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const refreshScrollTrigger = useCallback(() => {
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  }, []);

  const value = useMemo(
    () => ({ scrollTo, scrollToTop, stop, start, refreshScrollTrigger }),
    [scrollTo, scrollToTop, stop, start, refreshScrollTrigger],
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
};

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}
