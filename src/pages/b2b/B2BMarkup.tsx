import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, RotateCcw, Save, Trash2 } from 'lucide-react';
import { useCatalogStore } from '@/stores/catalog';
import type { MarkupRule } from '@/types';
import { SEO } from '@/components/common/SEO';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Feedback';

export const B2BMarkup: React.FC = () => {
  const { markupRules, saveMarkupRules, resetMarkupRules } = useCatalogStore();
  const [rules, setRules] = useState<MarkupRule[]>(markupRules);
  const [addOpen, setAddOpen] = useState(false);
  const [newCat, setNewCat] = useState('');
  const [newMethod, setNewMethod] = useState<'percentage' | 'fixed'>('percentage');
  const [newAmount, setNewAmount] = useState(5);

  const updateRule = (id: string, patch: Partial<MarkupRule>) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleSave = () => {
    saveMarkupRules(rules);
    toast.success('Markup demonstration rules saved locally.');
  };

  const handleReset = () => {
    resetMarkupRules();
    setRules(useCatalogStore.getState().markupRules);
    toast.success('Reset markup rules to initial defaults.');
  };

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.trim()) {
      toast.error('Enter a category name.');
      return;
    }
    const created: MarkupRule = {
      id: `mk-${Date.now()}`,
      category: newCat.trim(),
      method: newMethod,
      amount: Math.max(0, Number(newAmount)),
      enabled: true,
    };
    const next = [...rules, created];
    setRules(next);
    saveMarkupRules(next);
    setNewCat('');
    setAddOpen(false);
    toast.success(`Added demo rule "${created.category}".`);
  };

  return (
    <div className="space-y-6">
      <SEO title="B2B Markup & Pricing Rules" path="/b2b/markup" noIndex />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold uppercase text-obsidian sm:text-4xl">
            Markup &amp; Pricing Rules
          </h1>
          <p className="text-xs text-obsidian/65">
            Changes persist locally in `saes-demo-b2b-markup`. These demo rules do not alter live supplier or public booking prices.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Button size="sm" variant="secondary" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => setAddOpen(true)}>
            Add Rule
          </Button>
          <Button size="sm" variant="outline" className="border-obsidian/20 text-obsidian hover:bg-obsidian hover:text-ivory" icon={<RotateCcw className="h-3.5 w-3.5" />} onClick={handleReset}>
            Reset Defaults
          </Button>
          <Button size="sm" icon={<Save className="h-3.5 w-3.5" />} onClick={handleSave}>
            Save Locally
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
        Demo Notice: Editing markup percentages or fixed ₹ margins here updates your local B2B demonstration state only and does not connect to an external quote pricing engine.
      </div>

      <div className="overflow-hidden rounded-3xl border border-obsidian/10 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-obsidian/10 bg-soft-white font-mono text-[11px] uppercase text-obsidian/70">
                <th className="px-5 py-3.5">Rule Category</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Sample Value</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian/10">
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td className="px-5 py-3.5 font-medium text-obsidian">{rule.category}</td>
                  <td className="px-5 py-3.5">
                    <select
                      aria-label={`Method for ${rule.category}`}
                      value={rule.method}
                      onChange={(e) =>
                        updateRule(rule.id, { method: e.target.value as 'percentage' | 'fixed' })
                      }
                      className="rounded-xl border border-obsidian/15 bg-soft-white px-3 py-1.5 text-xs"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed (₹)</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      {rule.method === 'fixed' && <span className="text-xs text-obsidian/60">₹</span>}
                      <input
                        type="number"
                        step="0.5"
                        min={0}
                        aria-label={`Amount for ${rule.category}`}
                        value={rule.amount}
                        onChange={(e) => updateRule(rule.id, { amount: Number(e.target.value) })}
                        className="w-24 rounded-xl border border-obsidian/15 bg-soft-white px-3 py-1.5 font-mono text-xs"
                      />
                      {rule.method === 'percentage' && <span className="text-xs text-obsidian/60">%</span>}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => updateRule(rule.id, { enabled: !rule.enabled })}
                    >
                      <Badge variant={rule.enabled ? 'emerald' : 'slate'} tone="light">
                        {rule.enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      aria-label={`Delete ${rule.category}`}
                      onClick={() => {
                        const next = rules.filter((r) => r.id !== rule.id);
                        setRules(next);
                        saveMarkupRules(next);
                        toast.success(`Removed "${rule.category}"`);
                      }}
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

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Demo Markup Rule">
        <form onSubmit={handleAddRule} className="space-y-4">
          <div>
            <label htmlFor="mk-cat" className="mb-1 block text-xs font-medium text-stone">
              Rule Category
            </label>
            <input
              id="mk-cat"
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="e.g. Europe Luxury Rail"
              className="w-full rounded-md border border-ink/16 bg-paper px-3.5 py-2.5 text-sm text-ink"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="mk-method" className="mb-1 block text-xs font-medium text-stone">
                Method
              </label>
              <select
                id="mk-method"
                value={newMethod}
                onChange={(e) => setNewMethod(e.target.value as 'percentage' | 'fixed')}
                className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed (₹)</option>
              </select>
            </div>
            <div>
              <label htmlFor="mk-amt" className="mb-1 block text-xs font-medium text-stone">
                Value
              </label>
              <input
                id="mk-amt"
                type="number"
                step="0.5"
                value={newAmount}
                onChange={(e) => setNewAmount(Number(e.target.value))}
                className="w-full rounded-md border border-ink/16 bg-paper px-3 py-2.5 text-sm text-ink tabular-nums"
              />
            </div>
          </div>
          <Button type="submit">Add Rule</Button>
        </form>
      </Modal>
    </div>
  );
};
