'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Truck,
  RotateCcw,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/lib/types';
import { useStore } from '@/context/StoreContext';
import { JsonLd } from '@/components/JsonLd';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { addToCart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string>('details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    setError(null);
    api
      .getProductDetail(params.slug)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
        const sizes = res.product.sizes?.length ? res.product.sizes : ['M'];
        setSelectedSize(sizes.includes('M') ? 'M' : sizes[0]);
      })
      .catch((err) => setError(err.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-white">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e4e4e4] border-t-[#151413]" />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-28 text-center">
        <p className="text-[11px] tracking-[0.2em] text-[#66625c] uppercase">
          404 · Piece Not Found
        </p>
        <h1 className="mt-3 text-3xl font-normal text-[#151413]">
          {error || 'We could not find this piece.'}
        </h1>
        <Link
          href="/shop"
          className="mt-8 inline-block bg-[#151413] px-7 py-3.5 text-xs font-medium text-white"
        >
          Return to Archive
        </Link>
      </main>
    );
  }

  const sizes = product.sizes?.length ? product.sizes : ['S', 'L', 'M', 'XL'];
  const isShoe = (sizes[0] || '').match(/^\d/);
  const discountPct =
    product.compare_price && product.compare_price > product.price
      ? Math.round(((product.compare_price - product.price) / product.compare_price) * 100)
      : 0;

  const handleAdd = () => {
    addToCart(product, selectedSize, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, qty);
    router.push('/checkout');
  };

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.image_url,
    description: product.description,
    sku: product.sku,
    brand: { '@type': 'Brand', name: 'SenSz' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <main className="min-h-screen bg-white">
      <JsonLd data={productSchema} />
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-[#e4e4e4] bg-white">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4 text-[11px] text-[#66625c] md:px-14">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-[#151413] hover:underline">
              Home
            </Link>
            <span>/</span>
            <Link href="/shop" className="hover:text-[#151413] hover:underline">
              Shop
            </Link>
            {product.category && (
              <>
                <span>/</span>
                <Link
                  href={`/shop?category=${product.category.slug}`}
                  className="hover:text-[#151413] hover:underline"
                >
                  {product.category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-[#151413]">{product.name}</span>
          </div>

          <Link
            href="/shop"
            className="hidden items-center gap-1.5 text-[#151413] hover:underline sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Archive
          </Link>
        </div>
      </div>

      {/* Main PDP Grid */}
      <section className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-12">
        {/* LEFT: Studio Plinth Product Showcase */}
        <div className="border-b border-[#e4e4e4] bg-[#f7f7f6] p-8 md:p-14 lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="sticky top-[110px] flex flex-col gap-6">
            <div className="relative flex aspect-[4/4.6] w-full items-center justify-center bg-white p-10 md:p-16">
              {discountPct > 0 && (
                <span className="absolute left-6 top-6 bg-[#151413] px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-white uppercase">
                  Save {discountPct}%
                </span>
              )}
              <span className="absolute right-6 top-6 text-[10px] tracking-[0.18em] text-[#66625c] uppercase">
                {product.sku}
              </span>
              <img
                src={product.image_url}
                alt={product.name}
                className="max-h-[540px] max-w-full object-contain drop-shadow-[0_28px_40px_rgba(0,0,0,0.12)] transition-transform duration-500 hover:scale-105"
              />
            </div>

            {/* Studio Spec Strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-[#e4e4e4] pt-5 text-center text-[11px] text-[#66625c]">
              <div className="flex flex-col items-center gap-1.5">
                <Truck className="h-4 w-4 text-[#151413]" strokeWidth={1.4} />
                <span>Free express over $350</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <RotateCcw className="h-4 w-4 text-[#151413]" strokeWidth={1.4} />
                <span>30-day studio returns</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#151413]" strokeWidth={1.4} />
                <span>Authentic SenSz release</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Sticky Buy Box & Editorial Details */}
        <div className="px-6 py-10 md:px-12 lg:col-span-5 lg:py-14">
          <div className="mx-auto max-w-lg">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#66625c] uppercase">
                {product.subtitle || 'SenSz Studio'} · {product.category?.name}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#151413]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                {product.stock > 0 ? `${product.stock} in stock` : 'Sold out'}
              </span>
            </div>

            <h1 className="mt-3 text-[34px] font-normal leading-[1.08] tracking-[-0.02em] text-[#151413] md:text-[40px]">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-[22px] font-normal text-[#151413]">
                ${product.price.toFixed(2)}
              </span>
              {product.compare_price && (
                <s className="text-sm text-[#66625c]">
                  ${product.compare_price.toFixed(2)}
                </s>
              )}
            </div>

            {product.color_name && (
              <div className="mt-5 flex items-center gap-2.5 text-xs text-[#66625c]">
                <span
                  className="h-4 w-4 rounded-full border border-black/20"
                  style={{ backgroundColor: product.color_hex || '#151413' }}
                />
                <span>Color: <strong className="font-medium text-[#151413]">{product.color_name}</strong></span>
              </div>
            )}

            <p className="mt-5 text-[13px] leading-relaxed text-[#66625c]">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mt-8 border-t border-[#e4e4e4] pt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#151413]">
                  {isShoe ? 'Select Shoe Size (EU)' : 'Select Size'} —{' '}
                  <span className="text-[#66625c]">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#66625c] underline underline-offset-4 hover:text-[#151413]"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Size guide
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {sizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`inline-flex min-h-[44px] min-w-[52px] cursor-pointer items-center justify-center rounded-[30px] border px-4 text-xs transition-all ${
                      selectedSize === sz
                        ? 'border-[#151413] bg-[#151413] text-white'
                        : 'border-[#c8c8c8] bg-white text-[#151413] hover:border-[#151413]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity + Primary CTAs */}
            <div className="mt-7 space-y-3">
              <div className="flex gap-3">
                <div className="inline-flex h-[54px] items-center border border-[#c8c8c8] bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="h-full cursor-pointer px-4 text-[#151413] hover:bg-[#f7f7f6]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[36px] text-center text-xs font-medium tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    className="h-full cursor-pointer px-4 text-[#151413] hover:bg-[#f7f7f6]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex h-[54px] flex-1 cursor-pointer items-center justify-center gap-2 bg-[#151413] text-[13px] font-medium text-white transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to bag
                    </>
                  ) : (
                    `Add to bag — $${(product.price * qty).toFixed(2)}`
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex h-[50px] w-full cursor-pointer items-center justify-center border border-[#151413] bg-white text-[12px] font-medium text-[#151413] transition-colors hover:bg-[#151413] hover:text-white"
              >
                Buy now · Instant checkout
              </button>
            </div>

            {/* Editorial Accordions */}
            <div className="mt-10 divide-y divide-[#e4e4e4] border-y border-[#e4e4e4]">
              {[
                {
                  id: 'details',
                  title: 'Materials & Craftsmanship',
                  body:
                    product.fabric_details ||
                    'Cut in a relaxed architectural silhouette with heavyweight studio-grade textiles.',
                },
                {
                  id: 'fit',
                  title: 'Size & Fit',
                  body: isShoe
                    ? 'True to EU sizing. If you are between sizes, we recommend sizing up for a relaxed fit.'
                    : 'Relaxed, boxy drop-shoulder runway silhouette. Take your usual size for the intended drape.',
                },
                {
                  id: 'shipping',
                  title: 'Shipping & Returns',
                  body: 'Complimentary express courier shipping on all orders over $350. Standard worldwide delivery $18. Easy 30-day returns in original unworn condition.',
                },
              ].map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="flex w-full cursor-pointer items-center justify-between py-4 text-left text-xs font-medium text-[#151413]"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#66625c] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs leading-relaxed text-[#66625c]">
                        {acc.body}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Related Pieces */}
      {related.length > 0 && (
        <section className="border-t border-[#e4e4e4] bg-white py-16">
          <div className="mx-auto max-w-[1600px] px-6 md:px-14">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                  Complete Your Rotation
                </p>
                <h2 className="mt-1 text-[28px] font-normal tracking-[-0.02em] text-[#151413]">
                  You May Also Like.
                </h2>
              </div>
              <Link
                href="/shop"
                className="text-xs font-medium text-[#151413] underline underline-offset-4"
              >
                Shop all
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  className="group border-t border-[#c8c8c8] pt-4"
                >
                  <div className="flex aspect-[4/5] items-center justify-center bg-[#f7f7f6] p-6">
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[10px] tracking-[0.14em] text-[#66625c] uppercase">
                        {item.subtitle || 'SenSz'}
                      </p>
                      <p className="mt-0.5 text-[13px] font-medium text-[#151413] group-hover:underline">
                        {item.name}
                      </p>
                    </div>
                    <span className="text-xs text-[#151413]">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-lg border border-[#d9d9d9] bg-white p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#e4e4e4] pb-4">
              <h3 className="text-lg font-normal text-[#151413]">
                SenSz Size Guide
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="cursor-pointer p-1 text-[#151413]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto text-xs">
              {isShoe ? (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#e4e4e4] text-[10px] text-[#66625c] uppercase">
                      <th className="py-2">EU</th>
                      <th className="py-2">US Men</th>
                      <th className="py-2">UK</th>
                      <th className="py-2">Foot Length (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0ee]">
                    {[
                      ['40', '7', '6', '25.0'],
                      ['41', '8', '7', '25.8'],
                      ['42', '8.5', '7.5', '26.5'],
                      ['43', '9.5', '8.5', '27.3'],
                      ['44', '10', '9', '28.0'],
                      ['45', '11', '10', '28.8'],
                      ['46', '12', '11', '29.5'],
                    ].map((r) => (
                      <tr key={r[0]}>
                        <td className="py-2 font-medium">{r[0]}</td>
                        <td className="py-2">{r[1]}</td>
                        <td className="py-2">{r[2]}</td>
                        <td className="py-2">{r[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#e4e4e4] text-[10px] text-[#66625c] uppercase">
                      <th className="py-2">Size</th>
                      <th className="py-2">Chest (in)</th>
                      <th className="py-2">Length (in)</th>
                      <th className="py-2">Shoulder (in)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f0f0ee]">
                    {[
                      ['S', '44"', '27.5"', '21"'],
                      ['M', '46"', '28.5"', '22"'],
                      ['L', '48"', '29.5"', '23"'],
                      ['XL', '51"', '30.5"', '24"'],
                    ].map((r) => (
                      <tr key={r[0]}>
                        <td className="py-2 font-medium">{r[0]}</td>
                        <td className="py-2">{r[1]}</td>
                        <td className="py-2">{r[2]}</td>
                        <td className="py-2">{r[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
