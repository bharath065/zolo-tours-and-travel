import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Coordinates subtle GSAP route-content entrance transitions without remounting
 * persistent layout shells (header, sidebar, footer), and refreshes ScrollTrigger
 * once the new route content settles.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  routeKey,
  children,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      gsap.set(el, { clearProps: 'opacity,transform' });
      ScrollTrigger.refresh();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform',
          onComplete: () => {
            ScrollTrigger.refresh();
          },
        },
      );
    }, containerRef);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 260);

    return () => {
      window.clearTimeout(refreshTimer);
      ctx.revert();
    };
  }, [routeKey]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
};
