import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Edit3, Eye, FileText, Image as ImageIcon, Layout, Plus, Tag, Trash2, Upload } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { BlogArticle, OfferCampaign, WebsitePageRecord } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal, SafeImage } from '@/components/ui/Feedback';
import { Tabs } from '@/components/ui/Interactive';
import { addDaysIso } from '@/utils/storage';

export const AdminContent: React.FC = () => {
  const {
    blogs,
    addBlog,
    updateBlog,
    deleteBlog,
    mediaAssets,
    addMediaAsset,
    deleteMediaAsset,
    websitePages,
    updateWebsitePage,
    offers,
    addOffer,
    updateOffer,
    deleteOffer,
  } = useCatalogStore();

  const [activeTab, setActiveTab] = useState<'blogs' | 'media' | 'pages' | 'offers'>('blogs');

  // Blog Modal State
  const [blogModal, setBlogModal] = useState(false);
  const [editBlogId, setEditBlogId] = useState<string | null>(null);
  const [blogForm, setBlogForm] = useState({
    title: '',
    category: 'Travel Guides',
    excerpt: '',
    body: '',
    status: 'published' as 'published' | 'draft',
  });
  const [previewBlog, setPreviewBlog] = useState<BlogArticle | null>(null);

  // Page Modal State
  const [editPage, setEditPage] = useState<WebsitePageRecord | null>(null);

  // Offer Modal State
  const [offerModal, setOfferModal] = useState(false);
  const [editOfferId, setEditOfferId] = useState<string | null>(null);
  const [offerForm, setOfferForm] = useState({
    title: '',
    code: '',
    category: 'International',
    discountLabel: '10% Off (Demo)',
    discountValue: 10,
    discountType: 'percent' as 'percent' | 'flat',
    description: '',
    validUntil: addDaysIso(60),
  });

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogForm.title.trim()) {
      toast.error('Article title is required.');
      return;
    }
    const paragraphs = blogForm.body
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);

    if (editBlogId) {
      updateBlog(editBlogId, {
        title: blogForm.title.trim(),
        category: blogForm.category.trim(),
        excerpt: blogForm.excerpt.trim(),
        content: paragraphs.length ? paragraphs : ['Updated demo article content.'],
        status: blogForm.status,
      });
      toast.success('Article updated locally (live on /blog).');
    } else {
      const slug = blogForm.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      addBlog({
        id: `blog-${Date.now()}`,
        slug: `${slug}-${Math.floor(10 + Math.random() * 89)}`,
        title: blogForm.title.trim(),
        category: blogForm.category.trim(),
        author: 'Zolo Admin Demo',
        publishedAt: new Date().toISOString().split('T')[0],
        readTime: '4 min read',
        coverImage:
          'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
        excerpt: blogForm.excerpt.trim() || 'New editorial story drafted in Admin CMS demo.',
        content: paragraphs.length ? paragraphs : ['Sample paragraph created in Admin Content demo.'],
        tags: [blogForm.category.trim()],
        status: blogForm.status,
      });
      toast.success('New demo article added locally.');
    }
    setBlogModal(false);
  };

  const handleUploadMediaFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        addMediaAsset({
          title: file.name,
          url: reader.result,
          category: 'Local Preview Upload',
          dimensions: `${Math.round(file.size / 1024)} KB`,
        });
        toast.success(`Added local browser preview for "${file.name}".`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerForm.title.trim() || !offerForm.code.trim()) {
      toast.error('Offer title and coupon code are required.');
      return;
    }
    if (editOfferId) {
      updateOffer(editOfferId, {
        ...offerForm,
        code: offerForm.code.trim().toUpperCase(),
      });
      toast.success('Offer updated locally (synced with /offers).');
    } else {
      const created: OfferCampaign = {
        id: `off-${Date.now()}`,
        title: offerForm.title.trim(),
        code: offerForm.code.trim().toUpperCase(),
        category: offerForm.category,
        discountType: offerForm.discountType,
        discountValue: Number(offerForm.discountValue),
        discountLabel: offerForm.discountLabel,
        description: offerForm.description.trim() || 'Custom campaign added via Admin CMS demo.',
        validUntil: offerForm.validUntil,
        terms: ['Demo campaign created locally in Admin Content.'],
        image:
          'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1000&q=80',
        active: true,
      };
      addOffer(created);
      toast.success('Offer added locally (now active on /offers).');
    }
    setOfferModal(false);
  };

  return (
    <div className="space-y-6">
      <SEO title="Admin Content Management (Demo)" path="/admin/content" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Content Management (Demo)
          </h1>
          <p className="text-xs text-obsidian/65">
            Local browser CMS demonstration — no remote publishing server or cloud CDN storage is used.
          </p>
        </div>
        <Badge variant="amber" tone="light">Local Browser Persistence</Badge>
      </div>

      <Tabs
        activeId={activeTab}
        onChange={(id) => setActiveTab(id as typeof activeTab)}
        tabs={[
          { id: 'blogs', label: 'Blog Posts', count: blogs.length, icon: <FileText className="h-4 w-4" /> },
          { id: 'media', label: 'Media Library', count: mediaAssets.length, icon: <ImageIcon className="h-4 w-4" /> },
          { id: 'pages', label: 'Website Pages', count: websitePages.length, icon: <Layout className="h-4 w-4" /> },
          { id: 'offers', label: 'Offers & Promotions', count: offers.length, icon: <Tag className="h-4 w-4" /> },
        ]}
      />

      {/* BLOGS TAB */}
      {activeTab === 'blogs' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                setEditBlogId(null);
                setBlogForm({
                  title: '',
                  category: 'Travel Guides',
                  excerpt: '',
                  body: '',
                  status: 'published',
                });
                setBlogModal(true);
              }}
            >
              New Article
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {blogs.map((b) => (
              <div key={b.id} className="rounded-3xl border border-obsidian/10 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <Badge variant={b.status === 'published' ? 'emerald' : 'slate'} tone="light">{b.status}</Badge>
                  <span className="text-xs text-obsidian/60">{b.publishedAt}</span>
                </div>
                <h2 className="mt-3 font-display text-xl uppercase text-obsidian">{b.title}</h2>
                <p className="mt-1 line-clamp-2 text-xs text-obsidian/70">{b.excerpt}</p>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-obsidian/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setPreviewBlog(b)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs hover:bg-obsidian/5"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditBlogId(b.id);
                      setBlogForm({
                        title: b.title,
                        category: b.category,
                        excerpt: b.excerpt,
                        body: b.content.join('\n\n'),
                        status: b.status,
                      });
                      setBlogModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs hover:bg-obsidian/5"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateBlog(b.id, { status: b.status === 'published' ? 'draft' : 'published' })
                    }
                    className="rounded-lg px-2.5 py-1 text-xs text-gold-deep hover:bg-amber-50"
                  >
                    Toggle Status
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteBlog(b.id);
                      toast.success('Deleted demo article.');
                    }}
                    className="ml-auto rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${b.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MEDIA TAB */}
      {activeTab === 'media' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-obsidian/10 bg-white p-4">
            <span className="text-xs text-obsidian/70">
              Upload an image from your device for local browser preview (`FileReader`), stored in demo state.
            </span>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-terracotta-dark px-4 py-2 text-xs font-medium text-cream hover:bg-[#8B4D33]">
              <Upload className="h-3.5 w-3.5" />
              <span>Preview Local Image</span>
              <input type="file" accept="image/*" onChange={handleUploadMediaFile} className="sr-only" />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mediaAssets.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-2xl border border-obsidian/10 bg-white shadow-sm">
                <div className="h-40 w-full">
                  <SafeImage src={m.url} alt={m.title} className="h-full w-full object-cover" />
                </div>
                <div className="p-4">
                  <p className="truncate text-sm font-semibold text-obsidian">{m.title}</p>
                  <p className="text-[11px] text-obsidian/60">
                    {m.category} • {m.dimensions}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      deleteMediaAsset(m.id);
                      toast.success('Removed media entry.');
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3 w-3" /> Remove Entry
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* WEBSITE PAGES TAB */}
      {activeTab === 'pages' && (
        <div className="space-y-4">
          {websitePages.map((pg) => (
            <div
              key={pg.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-obsidian/10 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={pg.status === 'published' ? 'emerald' : 'amber'} tone="light">{pg.status}</Badge>
                  <span className="font-mono text-xs text-gold-deep">{pg.route}</span>
                </div>
                <h2 className="mt-1 font-display text-xl uppercase text-obsidian">{pg.title}</h2>
                <p className="text-xs text-obsidian/70">{pg.summary}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setEditPage(pg)}>
                  Edit Demo Summary
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-obsidian/20 text-obsidian"
                  onClick={() =>
                    updateWebsitePage(pg.id, {
                      status: pg.status === 'published' ? 'draft' : 'published',
                    })
                  }
                >
                  Toggle State
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* OFFERS TAB */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                setEditOfferId(null);
                setOfferForm({
                  title: '',
                  code: '',
                  category: 'International',
                  discountLabel: '10% Off (Demo)',
                  discountValue: 10,
                  discountType: 'percent',
                  description: '',
                  validUntil: addDaysIso(60),
                });
                setOfferModal(true);
              }}
            >
              Create Offer
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {offers.map((o) => (
              <div key={o.id} className="rounded-3xl border border-obsidian/10 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-gold-deep">{o.code}</span>
                  <button
                    type="button"
                    onClick={() => updateOffer(o.id, { active: !o.active })}
                  >
                    <Badge variant={o.active ? 'emerald' : 'slate'} tone="light">
                      {o.active ? 'Active' : 'Paused'}
                    </Badge>
                  </button>
                </div>
                <h2 className="mt-2 font-display text-xl uppercase text-obsidian">{o.title}</h2>
                <p className="mt-1 text-xs text-obsidian/70">
                  {o.discountLabel} • Valid until {o.validUntil}
                </p>
                <div className="mt-4 flex gap-2 border-t border-obsidian/10 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditOfferId(o.id);
                      setOfferForm({
                        title: o.title,
                        code: o.code,
                        category: o.category,
                        discountLabel: o.discountLabel,
                        discountValue: o.discountValue,
                        discountType: o.discountType,
                        description: o.description,
                        validUntil: o.validUntil,
                      });
                      setOfferModal(true);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs hover:bg-obsidian/5"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteOffer(o.id);
                      toast.success('Deleted demo offer.');
                    }}
                    className="ml-auto rounded-lg p-1 text-rose-600 hover:bg-rose-50"
                    aria-label={`Delete ${o.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Blog Create/Edit Modal */}
      <Modal
        open={blogModal}
        onClose={() => setBlogModal(false)}
        title={editBlogId ? 'Edit Article (Demo)' : 'New Blog Article (Demo)'}
      >
        <form onSubmit={handleSaveBlog} className="space-y-3">
          <input
            type="text"
            placeholder="Article Title *"
            value={blogForm.title}
            onChange={(e) => setBlogForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <input
            type="text"
            placeholder="Category"
            value={blogForm.category}
            onChange={(e) => setBlogForm((f) => ({ ...f, category: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <input
            type="text"
            placeholder="Short Excerpt"
            value={blogForm.excerpt}
            onChange={(e) => setBlogForm((f) => ({ ...f, excerpt: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <textarea
            rows={4}
            placeholder="Article paragraphs..."
            value={blogForm.body}
            onChange={(e) => setBlogForm((f) => ({ ...f, body: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <Button type="submit">Save Article</Button>
        </form>
      </Modal>

      {/* Blog Preview Modal */}
      <Modal open={!!previewBlog} onClose={() => setPreviewBlog(null)} title={previewBlog?.title || ''}>
        {previewBlog && (
          <div className="space-y-3 text-sm text-ink/85">
            <Badge variant="gold" tone="light">{previewBlog.category}</Badge>
            {previewBlog.content.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        )}
      </Modal>

      {/* Page Edit Modal */}
      <Modal open={!!editPage} onClose={() => setEditPage(null)} title="Edit Page Metadata (Demo)">
        {editPage && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateWebsitePage(editPage.id, {
                title: editPage.title,
                summary: editPage.summary,
                updatedAt: new Date().toISOString().split('T')[0],
              });
              setEditPage(null);
              toast.success('Page metadata updated locally.');
            }}
            className="space-y-3"
          >
            <input
              type="text"
              value={editPage.title}
              onChange={(e) => setEditPage({ ...editPage, title: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
            <textarea
              rows={3}
              value={editPage.summary}
              onChange={(e) => setEditPage({ ...editPage, summary: e.target.value })}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
            <Button type="submit">Save Locally</Button>
          </form>
        )}
      </Modal>

      {/* Offer Modal */}
      <Modal
        open={offerModal}
        onClose={() => setOfferModal(false)}
        title={editOfferId ? 'Edit Offer (Demo)' : 'Create Offer (Demo)'}
      >
        <form onSubmit={handleSaveOffer} className="space-y-3">
          <input
            type="text"
            placeholder="Campaign Title *"
            value={offerForm.title}
            onChange={(e) => setOfferForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Coupon Code *"
              value={offerForm.code}
              onChange={(e) => setOfferForm((f) => ({ ...f, code: e.target.value }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm uppercase text-ink"
            />
            <input
              type="date"
              value={offerForm.validUntil}
              onChange={(e) => setOfferForm((f) => ({ ...f, validUntil: e.target.value }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select
              value={offerForm.discountType}
              onChange={(e) =>
                setOfferForm((f) => ({ ...f, discountType: e.target.value as 'percent' | 'flat' }))
              }
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
            <input
              type="number"
              value={offerForm.discountValue}
              onChange={(e) => setOfferForm((f) => ({ ...f, discountValue: Number(e.target.value) }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
          <input
            type="text"
            placeholder="Display Label (e.g. 10% Off)"
            value={offerForm.discountLabel}
            onChange={(e) => setOfferForm((f) => ({ ...f, discountLabel: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <Button type="submit">Save Offer</Button>
        </form>
      </Modal>
    </div>
  );
};
