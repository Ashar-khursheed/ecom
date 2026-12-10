'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Check, Search, ArrowUpRight } from 'lucide-react';
import type { Category, Product } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

interface CatalogSectionProps {
  categories: Category[];
  products: Product[];
  showHeader?: boolean;
  initialCategory?: string;
}

export function CatalogSection({
  categories,
  products,
  showHeader = true,
  initialCategory = 'all',
}: CatalogSectionProps) {
  const { addToCart } = useStore();
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>(
    'featured'
  );
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [addedId, setAddedId] = useState<number | null>(null);

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.category?.slug === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.subtitle || '').toLowerCase().includes(q) ||
          (p.fabric_details || '').toLowerCase().includes(q) ||
          (p.category?.name || '').toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCategory, search, sortBy]);

  const handleQuickAdd = (product: Product) => {
    const sizes = product.sizes?.length ? product.sizes : ['M'];
    const size =
      selectedSizes[product.id] || (sizes.includes('M') ? 'M' : sizes[0]);
    addToCart(product, size, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1300);
  };

  return (
    <section className="bg-white py-16 md:py-24">
      <div className="mx-auto max-w-[1600px] px-6 md:px-14">
        {showHeader && (
          <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#c8c8c8] pb-6 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                SenSz Collection
              </p>
              <h2 className="mt-2 text-[36px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[46px]">
                Shop the Archive.
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#151413] underline-offset-4 hover:underline"
            >
              View full catalog
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {/* Filter Bar */}
        <div className="mb-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveCategory('all')}
              className={`cursor-pointer rounded-[30px] border px-4 py-2 text-[11px] transition-colors ${
                activeCategory === 'all'
                  ? 'border-[#151413] bg-[#151413] text-white'
                  : 'border-[#c8c8c8] bg-white text-[#151413] hover:border-[#151413]'
              }`}
            >
              All ({products.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.slug)}
                className={`cursor-pointer rounded-[30px] border px-4 py-2 text-[11px] transition-colors ${
                  activeCategory === cat.slug
                    ? 'border-[#151413] bg-[#151413] text-white'
                    : 'border-[#c8c8c8] bg-white text-[#151413] hover:border-[#151413]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66625c]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search SenSz pieces..."
                className="w-56 border border-[#c8c8c8] bg-white py-2 pl-9 pr-3 text-xs text-[#151413] placeholder:text-[#66625c] focus:border-[#151413] focus:outline-none"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as 'featured' | 'price_asc' | 'price_desc'
                )
              }
              className="cursor-pointer border border-[#c8c8c8] bg-white px-3 py-2 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="border border-[#c8c8c8] bg-[#f7f7f6] py-20 text-center">
            <p className="text-xs text-[#66625c]">No pieces match your filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((product) => {
              const sizes = product.sizes?.length
                ? product.sizes
                : ['S', 'L', 'M', 'XL'];
              const currentSize =
                selectedSizes[product.id] ||
                (sizes.includes('M') ? 'M' : sizes[0]);
              const isAdded = addedId === product.id;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35 }}
                  className="group flex flex-col justify-between border-t border-[#c8c8c8] pt-4"
                >
                  <div>
                    <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#f7f7f6] p-6">
                      <Link
                        href={`/product/${product.slug}`}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="max-h-full max-w-full object-contain transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </Link>
                      <span className="absolute left-3 top-3 text-[10px] tracking-[0.14em] text-[#66625c] uppercase">
                        {product.category?.name}
                      </span>

                      {/* Hover Quick Size & Add */}
                      <div className="absolute inset-x-0 bottom-0 translate-y-full border-t border-[#e4e4e4] bg-white/95 p-3 backdrop-blur-sm transition-transform duration-300 group-hover:translate-y-0">
                        <div className="mb-2.5 flex flex-wrap justify-center gap-1">
                          {sizes.map((sz) => (
                            <button
                              key={sz}
                              onClick={() =>
                                setSelectedSizes((prev) => ({
                                  ...prev,
                                  [product.id]: sz,
                                }))
                              }
                              className={`h-7 min-w-7 cursor-pointer rounded-[30px] border px-2 text-[10px] transition-colors ${
                                currentSize === sz
                                  ? 'border-[#151413] bg-[#151413] text-white'
                                  : 'border-[#c8c8c8] bg-white text-[#151413] hover:border-[#151413]'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => handleQuickAdd(product)}
                          className="flex w-full cursor-pointer items-center justify-center gap-1.5 bg-[#151413] py-2.5 text-[11px] font-medium text-white transition-opacity hover:opacity-90"
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              Added
                            </>
                          ) : (
                            `Add to bag · ${currentSize}`
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3.5 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] tracking-[0.14em] text-[#66625c] uppercase">
                          {product.subtitle || 'SenSz'}
                        </p>
                        <Link
                          href={`/product/${product.slug}`}
                          className="mt-0.5 block text-[13px] font-medium text-[#151413] hover:underline"
                        >
                          {product.name}
                        </Link>
                      </div>
                      <div className="text-right">
                        <p className="text-[12px] text-[#151413]">
                          ${product.price.toFixed(2)}
                        </p>
                        {product.compare_price && (
                          <p className="text-[11px] text-[#66625c] line-through">
                            ${product.compare_price.toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
