import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Edit3, Eye, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { PackageCategory, TravelPackage } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';
import { formatInrExact } from '@/utils/currency';

const PACKAGE_CATEGORIES: PackageCategory[] = [
  'domestic',
  'international',
  'honeymoon',
  'family',
  'educational',
  'cruise',
  'spiritual',
  'luxury',
  'corporate',
  'wedding',
  'europe',
  'customised',
];

export const AdminPackages: React.FC = () => {
  const { packages, addPackage, updatePackage, deletePackage } = useCatalogStore();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TravelPackage | null>(null);

  const [form, setForm] = useState({
    title: '',
    destination: '',
    country: 'India',
    category: 'domestic' as PackageCategory,
    durationDays: 5,
    priceInr: 35000,
    overview: '',
    coverImage:
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return packages;
    return packages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.destination.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q),
    );
  }, [packages, query]);

  const openNew = () => {
    setEditingId(null);
    setForm({
      title: '',
      destination: '',
      country: 'India',
      category: 'domestic',
      durationDays: 5,
      priceInr: 35000,
      overview: '',
      coverImage:
        'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    });
    setModalOpen(true);
  };

  const openEdit = (pkg: TravelPackage) => {
    setEditingId(pkg.id);
    setForm({
      title: pkg.title,
      destination: pkg.destination,
      country: pkg.country,
      category: pkg.category,
      durationDays: pkg.durationDays,
      priceInr: pkg.priceInr,
      overview: pkg.overview,
      coverImage: pkg.coverImage,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.destination.trim()) {
      toast.error('Package title and destination are required.');
      return;
    }

    const nights = Math.max(1, form.durationDays - 1);
    if (editingId) {
      updatePackage(editingId, {
        title: form.title.trim(),
        destination: form.destination.trim(),
        country: form.country.trim(),
        category: form.category,
        durationDays: form.durationDays,
        durationNights: nights,
        durationLabel: `${nights} Nights / ${form.durationDays} Days`,
        priceInr: Number(form.priceInr),
        overview: form.overview.trim() || 'Curated demonstration holiday package.',
        coverImage: form.coverImage.trim(),
      });
      toast.success('Package updated — public /packages listing reflects changes immediately.');
    } else {
      const slug = form.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const created: TravelPackage = {
        id: `pkg-${Date.now()}`,
        slug: `${slug}-${Math.floor(100 + Math.random() * 899)}`,
        title: form.title.trim(),
        destination: form.destination.trim(),
        destinationSlug: form.destination.trim().toLowerCase().replace(/\s+/g, '-'),
        country: form.country.trim(),
        category: form.category,
        experienceType: 'cultural-journeys',
        durationDays: form.durationDays,
        durationNights: nights,
        durationLabel: `${nights} Nights / ${form.durationDays} Days`,
        priceInr: Number(form.priceInr),
        rating: 4.8,
        reviewCount: 12,
        trending: true,
        featured: true,
        coverImage: form.coverImage.trim(),
        gallery: [],
        overview: form.overview.trim() || 'Curated demonstration holiday package added via Admin Console.',
        highlights: ['Curated boutique stay', 'Private sightseeing transfers', 'Daily breakfast'],
        accommodation: '4★ Boutique Resort',
        transportation: 'Private AC Vehicle',
        groupSizeMin: 2,
        groupSizeMax: 12,
        languages: ['English', 'Hindi'],
        departureCities: ['Chennai', 'Bengaluru', 'Mumbai'],
        tags: [form.category, form.destination.trim()],
        inclusions: ['Accommodation with breakfast', 'Airport & sightseeing transfers'],
        exclusions: ['Airfare', 'Personal expenses'],
        importantNotes: ['Created locally in Admin Package Management demo.'],
        itinerary: [
          {
            day: 1,
            title: `Arrive in ${form.destination.trim()}`,
            destination: form.destination.trim(),
            description: 'Arrival transfer and leisure evening.',
            activities: ['Check-in & orientation walk'],
            meals: ['Welcome Refreshment'],
            accommodation: 'Boutique 4★ Resort',
          },
        ],
      };
      addPackage(created);
      toast.success('Created new demo package — now visible on /packages.');
    }

    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <SEO title="Admin Package Management" path="/admin/packages" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Package Catalogue ({packages.length})
          </h1>
          <p className="text-xs text-obsidian/65">
            Synced with the public `/packages` &amp; `/trending` catalogue via `saes-demo-packages`.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-obsidian/50" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or destination..."
              className="w-60 rounded-full border border-obsidian/15 bg-white py-2 pl-9 pr-4 text-sm"
            />
          </div>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={openNew}>
            New Package
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
                <th className="px-4 py-3.5">Package</th>
                <th className="px-4 py-3.5">Destination</th>
                <th className="px-4 py-3.5">Duration</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5 text-right">Price</th>
                <th className="px-4 py-3.5">Rating</th>
                <th className="px-4 py-3.5">Flags</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {filtered.map((pkg) => (
                <tr key={pkg.id}>
                  <td className="px-4 py-3.5 font-semibold">{pkg.title}</td>
                  <td className="px-4 py-3.5 text-xs">
                    {pkg.destination}, {pkg.country}
                  </td>
                  <td className="px-4 py-3.5 text-xs">{pkg.durationLabel}</td>
                  <td className="px-4 py-3.5 uppercase font-mono text-xs">{pkg.category}</td>
                  <td className="px-4 py-3.5 text-right font-mono">{formatInrExact(pkg.priceInr)}</td>
                  <td className="px-4 py-3.5 text-xs">
                    <Star className="mr-1 inline h-3.5 w-3.5 fill-[#8F6D34] text-[#8F6D34]" />
                    {pkg.rating}
                  </td>
                  <td className="px-4 py-3.5 space-x-1">
                    <button
                      type="button"
                      onClick={() => updatePackage(pkg.id, { featured: !pkg.featured })}
                    >
                      <Badge variant={pkg.featured ? 'gold' : 'slate'} tone="light">
                        {pkg.featured ? 'Featured' : 'Standard'}
                      </Badge>
                    </button>
                    <button
                      type="button"
                      onClick={() => updatePackage(pkg.id, { trending: !pkg.trending })}
                    >
                      <Badge variant={pkg.trending ? 'emerald' : 'slate'} tone="light">
                        {pkg.trending ? 'Trending' : 'Regular'}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-1">
                    <Link
                      to={`/packages/${pkg.slug}`}
                      aria-label={`Preview ${pkg.title}`}
                      className="inline-flex rounded-lg p-1.5 hover:bg-obsidian/5"
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Edit ${pkg.title}`}
                      onClick={() => openEdit(pkg)}
                      className="rounded-lg p-1.5 hover:bg-obsidian/5"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${pkg.title}`}
                      onClick={() => setDeleteTarget(pkg)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Package Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Package (Demo)' : 'New Holiday Package (Demo)'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Package Title *"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Destination *"
              value={form.destination}
              onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
            <input
              type="text"
              placeholder="Country *"
              value={form.country}
              onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as PackageCategory }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink"
            >
              {PACKAGE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={2}
              max={30}
              placeholder="Days"
              value={form.durationDays}
              onChange={(e) => setForm((f) => ({ ...f, durationDays: Number(e.target.value) }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink"
            />
            <input
              type="number"
              min={1000}
              step={500}
              placeholder="Price INR"
              value={form.priceInr}
              onChange={(e) => setForm((f) => ({ ...f, priceInr: Number(e.target.value) }))}
              className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink"
            />
          </div>
          <textarea
            rows={3}
            placeholder="Overview..."
            value={form.overview}
            onChange={(e) => setForm((f) => ({ ...f, overview: e.target.value }))}
            className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
          />
          <Button type="submit">{editingId ? 'Save Package Changes' : 'Create Package'}</Button>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Package Deletion"
      >
        {deleteTarget && (
          <div className="space-y-4 text-sm">
            <p>
              Remove <strong>{deleteTarget.title}</strong> from the local demo package catalogue?
            </p>
            <div className="flex gap-3">
              <Button
                variant="danger"
                onClick={() => {
                  deletePackage(deleteTarget.id);
                  toast.success(`Deleted "${deleteTarget.title}" locally.`);
                  setDeleteTarget(null);
                }}
              >
                Delete Package
              </Button>
              <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
