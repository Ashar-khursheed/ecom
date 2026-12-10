'use client';

import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Category, Product } from '@/lib/types';

interface ProductModalProps {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'ONE SIZE', '39', '40', '41', '42', '43', '44'];

export function ProductModal({
  product,
  categories,
  onClose,
  onSaved,
}: ProductModalProps) {
  const [form, setForm] = useState({
    name: product?.name || '',
    category_id: product?.category_id || categories[0]?.id || 1,
    sku: product?.sku || '',
    subtitle: product?.subtitle || '',
    fabric_details: product?.fabric_details || '',
    description: product?.description || '',
    color_name: product?.color_name || '',
    price: product?.price?.toString() || '250',
    compare_price: product?.compare_price?.toString() || '',
    stock: product?.stock?.toString() || '20',
    image_url: product?.image_url || '/images/products/camel-coat.jpg',
    hanger_image_url: product?.hanger_image_url || '',
    sizes: product?.sizes?.length ? product.sizes : ['XS', 'S', 'M', 'L', 'XL'],
    is_featured: product?.is_featured ?? true,
    on_rail: product?.on_rail ?? false,
    rail_order: product?.rail_order?.toString() || '1',
    status: product?.status || 'active',
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleSize = (sz: string) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz],
    }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await api.adminUploadImage(file);
      setForm((prev) => ({
        ...prev,
        image_url: res.url,
        hanger_image_url: res.url,
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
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
        name: form.name,
        category_id: Number(form.category_id),
        sku: form.sku || undefined,
        subtitle: form.subtitle,
        fabric_details: form.fabric_details,
        description: form.description,
        color_name: form.color_name,
        price: Number(form.price),
        compare_price: form.compare_price ? Number(form.compare_price) : null,
        stock: Number(form.stock),
        image_url: form.image_url,
        hanger_image_url: form.hanger_image_url || form.image_url,
        sizes: form.sizes.length ? form.sizes : ['M'],
        is_featured: form.is_featured,
        on_rail: form.on_rail,
        rail_order: Number(form.rail_order) || 0,
        status: form.status as 'active' | 'draft' | 'archived',
      };

      if (product) {
        await api.adminUpdateProduct(product.id, payload);
      } else {
        await api.adminCreateProduct(payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-black/15 bg-[#F3F2EE] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/10 pb-4">
          <h2 className="text-sm font-semibold tracking-[0.2em] text-[#111111] uppercase">
            {product ? 'Edit Product' : 'New Product'}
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
                Product Name *
              </label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Category *
              </label>
              <select
                value={form.category_id}
                onChange={(e) =>
                  setForm({ ...form, category_id: Number(e.target.value) })
                }
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Price (€) *
              </label>
              <input
                required
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Compare Price (€)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.compare_price}
                onChange={(e) =>
                  setForm({ ...form, compare_price: e.target.value })
                }
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Stock *
              </label>
              <input
                required
                type="number"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                Fabric / Material
              </label>
              <input
                value={form.fabric_details}
                onChange={(e) =>
                  setForm({ ...form, fabric_details: e.target.value })
                }
                placeholder="100% Italian Virgin Wool"
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                SKU (optional)
              </label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                placeholder="Auto-generated if blank"
                className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="w-full border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
            />
          </div>

          {/* Image URL + File Upload */}
          <div>
            <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
              Product Image URL or Upload *
            </label>
            <div className="flex gap-2">
              <input
                required
                value={form.image_url}
                onChange={(e) =>
                  setForm({ ...form, image_url: e.target.value })
                }
                className="flex-1 border border-black/15 bg-white px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#111111] bg-[#111111] px-4 py-2 text-[10px] font-semibold tracking-[0.16em] text-white uppercase hover:bg-[#C81D25]">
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

          {/* Sizes */}
          <div>
            <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
              Available Sizes
            </label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SIZES.map((sz) => (
                <button
                  type="button"
                  key={sz}
                  onClick={() => toggleSize(sz)}
                  className={`cursor-pointer border px-2.5 py-1 text-[10px] font-semibold ${
                    form.sizes.includes(sz)
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-black/15 bg-white text-[#444340]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6 border-t border-black/10 pt-4 text-xs">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.on_rail}
                onChange={(e) =>
                  setForm({ ...form, on_rail: e.target.checked })
                }
              />
              <span className="font-medium">Show on &ldquo;The Rail&rdquo;</span>
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm({ ...form, is_featured: e.target.checked })
                }
              />
              <span className="font-medium">Featured Piece</span>
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as 'active' | 'draft' | 'archived',
                })
              }
              className="border border-black/15 bg-white px-2.5 py-1 text-xs"
            >
              <option value="active">Status: Active</option>
              <option value="draft">Status: Draft</option>
              <option value="archived">Status: Archived</option>
            </select>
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
              {saving ? 'Saving...' : product ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
