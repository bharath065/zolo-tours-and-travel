import React, { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { MobileDrawer } from './MobileDrawer';
import { Footer } from './Footer';
import { useSmoothScroll } from '@/components/motion/SmoothScrollProvider';
import { PageTransition } from '@/components/motion/PageTransition';

export const PublicLayout: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { scrollToTop, scrollTo } = useSmoothScroll();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash) as HTMLElement | null;
      if (target) {
        scrollTo(target, { offset: -84, duration: 0.75 });
        return;
      }
    }
    scrollToTop(true);
  }, [pathname, hash, scrollToTop, scrollTo]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-terracotta-dark focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to main content
      </a>
      <Header />
      <MobileDrawer />
      <main id="main-content" className="flex-1">
        <PageTransition routeKey={pathname}>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
};
