import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { SafeImage } from '@/components/ui/Feedback';
import { formatReadableDate } from '@/utils/storage';

export const BlogIndex: React.FC = () => {
  const blogs = useCatalogStore((s) => s.blogs).filter((b) => b.status === 'published');
  const featured = blogs.find((b) => b.featured) || blogs[0];
  const rest = blogs.filter((b) => b.id !== featured?.id);

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO title="Travel Journal & Field Notes" path="/blog" />

      <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
        <div className="border-b border-ink/12 pb-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-terracotta-dark">
            Zolo Editorial Journal · Sample
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium tracking-tight text-ink sm:text-6xl">
            Stories, Guides &amp; Field Notes
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-stone">
            Connected directly to the local Admin Content demonstration dataset—create or edit posts in Admin Content to see updates live here.
          </p>
        </div>

        {featured && (
          <Link
            to={`/blog/${featured.slug}`}
            className="group mt-10 grid grid-cols-1 overflow-hidden rounded-lg border border-ink/14 bg-cream transition-colors hover:border-ink/35 lg:grid-cols-12"
          >
            <div className="min-h-[280px] overflow-hidden lg:col-span-6">
              <SafeImage
                src={featured.coverImage}
                alt={featured.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-out-editorial group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-col justify-center p-8 lg:col-span-6 lg:p-10">
              <Badge variant="gold" tone="light" className="w-fit">
                Featured · {featured.category}
              </Badge>
              <h2 className="mt-4 font-serif text-3xl font-medium leading-tight text-ink transition-colors group-hover:text-terracotta-dark sm:text-4xl">
                {featured.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-stone">{featured.excerpt}</p>
              <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-ink/10 pt-4 text-xs text-stone">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Calendar className="h-3.5 w-3.5 text-brass-dark" />
                  {formatReadableDate(featured.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-brass-dark" />
                  {featured.readTime}
                </span>
                <span className="ml-auto inline-flex items-center gap-1 font-medium text-terracotta-dark">
                  Read Story <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        )}

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-lg border border-ink/12 bg-cream transition-colors hover:border-ink/35"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <SafeImage
                  src={post.coverImage}
                  alt={post.title}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out-editorial group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <Badge variant="slate" tone="light">
                    {post.category}
                  </Badge>
                  <h3 className="mt-3 font-serif text-2xl font-medium leading-snug text-ink transition-colors group-hover:text-terracotta-dark">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-stone">
                    {post.excerpt}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-ink/10 pt-3 text-xs text-stone tabular-nums">
                  <span>{formatReadableDate(post.publishedAt)}</span>
                  <span className="font-medium text-terracotta-dark">{post.readTime} →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
