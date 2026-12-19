import type { BlogArticle } from '@/types';

export const INITIAL_BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'blog-1',
    slug: 'slow-travel-guide-kerala-backwaters-munnar',
    title: 'The Art of Slow Travel Across Kerala’s Backwaters & Tea Hills',
    category: 'Domestic Escapes',
    author: 'Zolo Editorial Desk (Sample)',
    publishedAt: '2026-10-12',
    readTime: '5 min read',
    coverImage:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=80',
    excerpt:
      'Why pacing your journey from Fort Kochi to Munnar and Alleppey transforms a checklist holiday into a deeply restorative escape.',
    content: [
      'Most first-time itineraries try to squeeze five Kerala districts into four rushed days. Slow travel flips that formula on its head—giving you misty mornings in Munnar tea estates and unhurried afternoons gliding through Vembanad village canals.',
      'Start in Fort Kochi where Dutch, Portuguese, and Malabar architecture frame quiet waterfront cafés. From there, take the scenic climb up to Munnar for cool mountain air and spice-scented trails.',
      'Finally, step aboard a private kettuvallam houseboat in Alleppey. Watching coconut groves drift past at golden hour while local chefs prepare fresh karimeen pollichathu is the signature Kerala rhythm.',
    ],
    tags: ['Kerala', 'Slow Travel', 'Houseboats', 'South India'],
    featured: true,
    status: 'published',
  },
  {
    id: 'blog-2',
    slug: 'first-time-switzerland-scenic-rail-pass-india',
    title: 'First-Timer’s Guide to Swiss Scenic Trains from India',
    category: 'International Guides',
    author: 'Zolo Europe Desk (Sample)',
    publishedAt: '2026-09-28',
    readTime: '6 min read',
    coverImage:
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Understanding the Swiss Travel Pass, GoldenPass Panorama, and Jungfraujoch reservations for Indian travellers planning an alpine holiday.',
    content: [
      'Switzerland is designed around punctual, glass-roofed panoramic rail lines. Rather than renting a car and navigating mountain parking, Indian travellers benefit enormously from the unified Swiss Travel Pass.',
      'Pair Lucerne’s lakeside charm with Mt. Titlis, then ride the GoldenPass Express straight into Interlaken—the ideal base for Jungfraujoch (Top of Europe) and Lauterbrunnen waterfalls.',
      'Remember to factor Schengen visa timelines well in advance and carry layered thermal wear even during summer glacier excursions.',
    ],
    tags: ['Switzerland', 'Europe', 'Scenic Rail', 'Schengen'],
    status: 'published',
  },
  {
    id: 'blog-3',
    slug: 'bali-beyond-beaches-ubud-nusa-penida',
    title: 'Bali Beyond Beaches: Ubud Sanctuaries & Nusa Penida Cliffs',
    category: 'Honeymoon & Luxury',
    author: 'Zolo Island Specialists (Sample)',
    publishedAt: '2026-09-05',
    readTime: '4 min read',
    coverImage:
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'How to split your Bali stay between lush jungle pool villas in Ubud and dramatic cliffside sunsets in Uluwatu.',
    content: [
      'The secret to an unforgettable Bali itinerary lies in splitting your nights across two contrasting landscapes: inland Ubud for rainforest calm and Uluwatu or Seminyak for ocean drama.',
      'In Ubud, mornings begin with misty valley views and temple offerings before afternoon visits to terraced paddies and artisan workshops.',
      'A fast-boat excursion to Nusa Penida reveals Kelingking’s iconic limestone cliffs and turquoise coves—best explored with a private local driver starting early.',
    ],
    tags: ['Bali', 'Honeymoon', 'Indonesia', 'Island'],
    status: 'published',
  },
  {
    id: 'blog-4',
    slug: 'visa-forex-checklist-indian-international-travellers',
    title: 'Smart Visa & Forex Checklist for Indian International Travellers',
    category: 'Travel Tips',
    author: 'Zolo Advisory (Sample)',
    publishedAt: '2026-08-19',
    readTime: '5 min read',
    coverImage:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    excerpt:
      'Essential preparation tips covering passport validity, multi-currency forex cards, and verifying official embassy guidance before flying.',
    content: [
      'Before locking non-refundable flight fares, always check that your Indian passport has at least six months of validity beyond your return date and two blank pages.',
      'Carry a balanced blend of a zero-markup multi-currency forex card for hotel deposits and card swipes, alongside small-denomination destination cash for taxis and street markets.',
      'Because e-Visa and visa-on-arrival policies evolve regularly, always verify final embassy instructions close to departure.',
    ],
    tags: ['Visa', 'Forex', 'Travel Tips', 'Checklist'],
    status: 'published',
  },
];
