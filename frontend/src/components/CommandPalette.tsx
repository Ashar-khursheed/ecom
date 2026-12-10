'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowUpRight, FileText, ShoppingBag } from 'lucide-react';
import { api } from '@/lib/api';
import type { BlogPost, Product } from '@/lib/types';

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener('sensz:open-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('sensz:open-search', onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (!open || loaded) return;
    Promise.all([api.getProducts(), api.getPosts()])
      .then(([pRes, bRes]) => {
        setProducts(pRes.products || []);
        setPosts(bRes.posts || []);
        setLoaded(true);
      })
      .catch(() => {});
  }, [open, loaded]);

  const q = query.trim().toLowerCase();
  const matchedProducts = useMemo(
    () =>
      products
        .filter(
          (p) =>
            !q ||
            p.name.toLowerCase().includes(q) ||
            (p.category?.name || '').toLowerCase().includes(q) ||
            (p.fabric_details || '').toLowerCase().includes(q)
        )
        .slice(0, 5),
    [products, q]
  );

  const matchedPosts = useMemo(
    () =>
      posts
        .filter(
          (b) =>
            !q ||
            b.title.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q) ||
            b.excerpt.toLowerCase().includes(q)
        )
        .slice(0, 3),
    [posts, q]
  );

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[130] flex items-start justify-center bg-black/45 px-4 pt-[10vh] backdrop-blur-[4px]"
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden border border-[#d9d9d9] bg-white shadow-2xl"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 border-b border-[#e4e4e4] px-5 py-4">
              <Search className="h-4 w-4 text-[#66625c]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search SenSz pieces, sizes, 500 GSM fleece, or Journal guides..."
                className="flex-1 bg-transparent text-sm text-[#151413] placeholder:text-[#66625c] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer p-1 text-[#66625c] hover:text-[#151413]"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[65vh] overflow-y-auto p-5">
              {/* Products */}
              <div>
                <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#66625c] uppercase">
                  <ShoppingBag className="h-3 w-3" />
                  Pieces ({matchedProducts.length})
                </p>
                {matchedProducts.length === 0 ? (
                  <p className="py-3 text-xs text-[#66625c]">No matching pieces.</p>
                ) : (
                  <div className="divide-y divide-[#f0f0ee]">
                    {matchedProducts.map((p) => (
                      <Link
                        key={p.id}
                        href={`/product/${p.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between gap-4 py-2.5 transition-colors hover:bg-[#f7f7f6] px-2"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-10 items-center justify-center bg-[#f7f7f6] p-1">
                            <img
                              src={p.image_url}
                              alt={p.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div>
                            <p className="text-xs font-medium text-[#151413]">{p.name}</p>
                            <p className="text-[11px] text-[#66625c]">
                              {p.category?.name} · ${p.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#66625c]" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Journal Stories */}
              <div className="mt-6 border-t border-[#e4e4e4] pt-5">
                <p className="mb-2.5 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#66625c] uppercase">
                  <FileText className="h-3 w-3" />
                  Journal &amp; Fit Guides ({matchedPosts.length})
                </p>
                {matchedPosts.length === 0 ? (
                  <p className="py-2 text-xs text-[#66625c]">No matching journal articles.</p>
                ) : (
                  <div className="space-y-1">
                    {matchedPosts.map((post) => (
                      <Link
                        key={post.id}
                        href={`/blog/${post.slug}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-between px-2 py-2 text-xs hover:bg-[#f7f7f6]"
                      >
                        <span className="font-medium text-[#151413]">{post.title}</span>
                        <span className="ml-3 flex-shrink-0 text-[10px] text-[#66625c] uppercase">
                          {post.category}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#e4e4e4] bg-[#f7f7f6] px-5 py-2.5 text-[10px] text-[#66625c]">
              <span>SenSz Instant Search</span>
              <span>ESC to close · ⌘K to toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
