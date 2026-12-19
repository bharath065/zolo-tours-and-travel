import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, MapPin } from 'lucide-react';
import { SEO } from '@/components/common/SEO';
import { Button } from '@/components/ui/Button';

export const NotFound: React.FC = () => {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-paper px-4 pb-16 pt-28 text-center text-ink">
      <SEO title="Page Not Found" noIndex />
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-ink/18 bg-cream text-terracotta-dark">
        <Compass className="h-6 w-6" />
      </div>
      <p className="mt-5 font-mono text-xs uppercase tracking-[0.16em] text-terracotta-dark">
        Error 404 · Off the Map
      </p>
      <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-5xl">
        Route not found
      </h1>
      <p className="mt-3 max-w-md text-sm text-stone">
        The destination or page you requested could not be located. Return to Zolo tours &amp; travels or explore our curated destinations.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/">
          <Button icon={<Home className="h-4 w-4" />}>Return Home</Button>
        </Link>
        <Link to="/destinations">
          <Button variant="outline" tone="light" icon={<MapPin className="h-4 w-4" />}>
            Explore Destinations
          </Button>
        </Link>
        <Link to="/packages">
          <Button variant="secondary" tone="light">
            Browse Packages
          </Button>
        </Link>
      </div>
    </div>
  );
};
