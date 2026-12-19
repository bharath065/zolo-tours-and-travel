import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  noIndex?: boolean;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description = 'Zolo tours & travels — Curated domestic and international holidays, flights, hotels, trains, buses, cruises, visa assistance & forex planning from India.',
  path = '/',
  image = 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
  noIndex = false,
}) => {
  const fullTitle = title.toLowerCase().includes('zolo')
    ? title
    : `${title} | Zolo tours & travels`;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://zolotravels.example';
  const canonicalUrl = `${origin}${path.startsWith('/') ? path : `/${path}`}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:site_name" content="Zolo tours & travels" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
    </Helmet>
  );
};
