'use client';

import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Look, Product } from '@/lib/types';

interface LookModalProps {
  look: Look | null;
  allProducts: Product[];
  onClose: () => void;
  onSaved: () => void;
}

export function LookModal({
  look,
  allProducts,
  onClose,
  onSaved,
}: LookModalProps) {
  const [form, setForm] = useState({
    title: look?.title || '',
    season: look?.season || 'THREE PIECES — AUTUMN / WINTER',
    subtitle: look?.subtitle || '',
    model_image_url: look?.model_image_url || '/images/looks/look-1.jpg',
    display_order: look?.display_order?.toString() || '1',
    is_active: look?.is_active ?? true,
    product_ids: look?.products?.map((p) => p.id) || [],
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleProduct = (id: number) => {
    setForm((prev) => ({
      ...prev,
      product_ids: prev.product_ids.includes(id)
        ? prev.product_ids.filter((pid) => pid !== id)
        : [...prev.product_ids, id],
    }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.adminUploadImage(file);
      setForm((prev) => ({ ...prev, model_image_url: res.url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: form.title,
        season: form.season,
        subtitle: form.subtitle,
        model_image_url: form.model_image_url,
        display_order: Number(form.display_order) || 0,
        is_active: form.is_active,
        product_ids: form.product_ids,
      };
      if (look) {
        await api.adminUpdateLook(look.id, payload);
      } else {
        await api.adminCreateLook(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save look');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-black/15 bg-[#F3F2EE] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/10 pb-4">
          <h2 className="text-sm font-semibold tracking-[0.2em] text-[#111111] uppercase">
            {look ? 'Edit Editorial Look' : 'New Editorial Look'}
          </h2>
          <button
            onClick={onClose}
            className="cursor-pointer p-1 text-[#6B6A66] hover:text-[#111111]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 border border-[#C81D25]/30 bg-[#C81D25]/10 px-4 py-2.5 text-xs text-[#C81D25]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Look Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Look 05 — Studio Tailoring"
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Season Label
              </label>
              <input
                value={form.season}
                onChange={(e) => setForm({ ...form, season: e.target.value })}
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
              Model Image URL or Upload *
            </label>
            <div className="flex gap-2">
              <input
                required
                value={form.model_image_url}
                onChange={(e) =>
                  setForm({ ...form, model_image_url: e.target.value })
                }
                className="flex-1 border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 bg-[#111111] px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#C81D25]">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
              Select Pieces &ldquo;In This Look&rdquo; ({form.product_ids.length} selected)
            </label>
            <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto border border-black/10 bg-white p-3 sm:grid-cols-2">
              {allProducts.map((p) => {
                const checked = form.product_ids.includes(p.id);
                return (
                  <button
                    type="button"
                    key={p.id}
                    onClick={() => toggleProduct(p.id)}
                    className={`flex cursor-pointer items-center gap-2.5 border p-2 text-left text-xs transition-colors ${
                      checked
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-black/10 bg-[#F3F2EE] text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="h-10 w-8 flex-shrink-0 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold">{p.name}</p>
                      <p className={`text-[10px] ${checked ? 'text-white/75' : 'text-[#6B6A66]'}`}>
                        €{p.price}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-black/10 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border border-black/20 px-5 py-2.5 text-[10px] font-semibold tracking-[0.18em] uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer bg-[#111111] px-6 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white uppercase hover:bg-[#C81D25] disabled:opacity-50"
            >
              {saving ? 'Saving...' : look ? 'Save Look' : 'Create Look'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
