'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import type { Category, Product } from '@/lib/types';
import { CatalogSection } from '@/components/CatalogSection';

function ShopContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts()])
      .then(([catRes, prodRes]) => {
        setCategories(catRes.categories);
        setProducts(prodRes.products);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e4e4e4] border-t-[#151413]" />
      </div>
    );
  }

  return (
    <CatalogSection
      key={initialCategory}
      categories={categories}
      products={products}
      showHeader={false}
      initialCategory={initialCategory}
    />
  );
}

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="border-b border-[#e4e4e4] bg-white py-14">
        <div className="mx-auto max-w-[1600px] px-6 md:px-14">
          <p className="text-[10px] tracking-[0.22em] text-[#66625c] uppercase">
            SenSz · RUNWAY ARCHIVE
          </p>
          <h1 className="mt-2 text-[42px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[54px]">
            Shop All Pieces.
          </h1>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#66625c]">
            Court sneakers, heavyweight brushed fleece hoodies, loopback crew
            sweatshirts, and 280gsm studio tees — all live from the SenSz
            Laravel catalog.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center py-28">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e4e4e4] border-t-[#151413]" />
          </div>
        }
      >
        <ShopContent />
      </Suspense>
    </main>
  );
}
