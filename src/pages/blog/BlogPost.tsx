import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, Calendar, Clock, Share2, User } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState, SafeImage } from '@/components/ui/Feedback';
import { formatReadableDate } from '@/utils/storage';

export const BlogPost: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const blogs = useCatalogStore((s) => s.blogs);

  const post = blogs.find((b) => b.slug === slug);

  if (!post) {
    return (
      <div className="bg-paper px-4 pb-20 pt-32 text-ink">
        <SEO title="Article Not Found" noIndex />
        <div className="mx-auto max-w-2xl">
          <EmptyState
            title="Article Not Found"
            description="The requested article could not be located in our local editorial dataset."
            actionLabel="Back to Travel Journal"
            onAction={() => navigate('/blog')}
          />
        </div>
      </div>
    );
  }

  const related = blogs.filter((b) => b.id !== post.id && b.status === 'published').slice(0, 2);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard?.writeText(url);
      toast.success('Article link copied to clipboard.');
    } catch {
      toast.success('Article URL: ' + url);
    }
  };

  return (
    <div className="bg-paper pb-20 pt-24 text-ink sm:pt-28">
      <SEO
        title={post.title}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        image={post.coverImage}
      />

      <article className="mx-auto max-w-[780px] px-4 sm:px-6 lg:px-10">
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-xs font-medium text-terracotta-dark hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Travel Journal
        </Link>

        <div className="mt-6">
          <Badge variant="gold" tone="light">
            {post.category}
          </Badge>
          <h1 className="mt-3 font-serif text-4xl font-medium leading-[1.12] tracking-tight text-ink sm:text-5xl">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-ink/12 py-3 text-xs text-stone">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-brass-dark" /> {post.author}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-brass-dark" />
                {formatReadableDate(post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-brass-dark" /> {post.readTime}
              </span>
            </div>
            <Button
              size="sm"
              variant="outline"
              tone="light"
              icon={<Share2 className="h-3.5 w-3.5" />}
              onClick={handleShare}
            >
              Share
            </Button>
          </div>
        </div>

        <div className="mt-7 overflow-hidden rounded-lg border border-ink/14">
          <SafeImage
            src={post.coverImage}
            alt={post.title}
            className="max-h-[460px] w-full object-cover"
          />
        </div>

        <div className="mt-9 space-y-5 text-[17px] leading-[1.75] text-ink/88">
          {post.content.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap gap-2 border-t border-ink/12 pt-6">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-sm border border-ink/12 bg-cream px-2.5 py-1 font-mono text-[10px] text-stone"
            >
              #{tag}
            </span>
          ))}
        </div>

        {related.length > 0 && (
          <section className="mt-14 border-t border-ink/12 pt-10">
            <h2 className="font-serif text-2xl font-medium text-ink">More from the journal</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {related.map((r) => (
                <Link
                  key={r.id}
                  to={`/blog/${r.slug}`}
                  className="group rounded-lg border border-ink/14 bg-cream p-5 transition-colors hover:border-ink/35"
                >
                  <Badge variant="slate" tone="light">
                    {r.category}
                  </Badge>
                  <h3 className="mt-2.5 font-serif text-xl font-medium text-ink group-hover:text-terracotta-dark">
                    {r.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-stone">{r.readTime}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
};
