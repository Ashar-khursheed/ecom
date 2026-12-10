'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Truck, RotateCcw, Sparkles, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api';
import type { StorefrontPayload } from '@/lib/types';
import { SenSzRunway } from '@/components/SenSzRunway';
import { TheRailSection } from '@/components/TheRailSection';
import { MarqueeTicker } from '@/components/MarqueeTicker';
import { AeoFaqSection } from '@/components/AeoFaqSection';

export default function HomePage() {
  const [data, setData] = useState<StorefrontPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api
      .getStorefront()
      .then((res) => setData(res))
      .catch((err) => setError(err.message || 'Failed to load SenSz storefront'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-[calc(100vh-88px)] flex-col items-center justify-center bg-white">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e4e4e4] border-t-[#151413]" />
        <p className="mt-4 text-[10px] tracking-[0.26em] text-[#66625c] uppercase">
          Loading SenSz
        </p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="flex min-h-[calc(100vh-88px)] flex-col items-center justify-center bg-white px-6 text-center">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-[#151413] uppercase">
          Backend Connection Notice
        </p>
        <p className="mt-2 max-w-md text-xs text-[#66625c]">
          {error || 'Could not reach the Laravel API server.'}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 cursor-pointer bg-[#151413] px-6 py-3 text-[11px] font-medium text-white"
        >
          Retry Connection
        </button>
      </main>
    );
  }

  // Pick a representative piece for each category card
  const categoryCards = data.categories.map((cat) => {
    const rep = data.products.find((p) => p.category_id === cat.id);
    return { cat, rep };
  });

  const featuredProducts = data.products.slice(0, 4);
  const campaignLook = data.looks[2] || data.looks[0];

  return (
    <main className="min-h-screen bg-white">
      {/* SECTION 1: Flagship Interactive 3D Runway ("Try the Look.") */}
      <SenSzRunway looks={data.looks} />

      {/* Kinetic Editorial Marquee */}
      <MarqueeTicker />

      {/* SECTION 2: Architectural Value Proposition Strip */}
      <section className="border-b border-[#e4e4e4] bg-white">
        <div className="mx-auto grid max-w-[1600px] grid-cols-2 divide-x divide-[#e4e4e4] md:grid-cols-4">
          {[
            { icon: Truck, title: 'Express Courier', sub: 'Complimentary over $350' },
            { icon: Sparkles, title: 'Runway Editions', sub: 'Limited seasonal drops' },
            { icon: RotateCcw, title: '30-Day Returns', sub: 'Effortless studio exchange' },
            { icon: ShieldCheck, title: 'Verified Quality', sub: 'Heavyweight 460–500 GSM' },
          ].map(({ icon: Icon, title, sub }) => (
            <div
              key={title}
              className="flex items-center gap-3.5 px-6 py-5 md:px-10"
            >
              <Icon className="h-4 w-4 flex-shrink-0 text-[#151413]" strokeWidth={1.4} />
              <div>
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#151413] uppercase">
                  {title}
                </p>
                <p className="text-[11px] text-[#66625c]">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: Curated Category Showcase */}
      <section className="border-b border-[#e4e4e4] bg-white py-16 md:py-20">
        <div className="mx-auto max-w-[1600px] px-6 md:px-14">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[10px] tracking-[0.22em] text-[#66625c] uppercase">
                Curated Departments
              </p>
              <h2 className="mt-2 text-[34px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[42px]">
                Shop by Category.
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#151413] underline-offset-4 hover:underline"
            >
              View all pieces
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categoryCards.map(({ cat, rep }) => (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col justify-between border border-[#e4e4e4] bg-[#f7f7f6] p-6 transition-colors hover:border-[#151413]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                    {cat.products_count ?? 0} Pieces
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#151413] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </div>

                <div className="my-6 flex h-52 items-center justify-center">
                  {rep && (
                    <img
                      src={rep.image_url}
                      alt={cat.name}
                      className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.1)] transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                </div>

                <div className="border-t border-[#e4e4e4] pt-4">
                  <h3 className="text-lg font-normal text-[#151413]">{cat.name}</h3>
                  <p className="mt-1 line-clamp-1 text-xs text-[#66625c]">
                    {cat.description}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: Compact, Zero-Empty-Space Interactive "The Rail." */}
      <TheRailSection products={data.rail_products} />

      {/* SECTION 5: Split Editorial Campaign Story Banner */}
      {campaignLook && (
        <section className="border-b border-[#e4e4e4] bg-white">
          <div className="mx-auto grid max-w-[1600px] grid-cols-1 lg:grid-cols-12">
            <div className="flex flex-col justify-center px-6 py-16 md:px-14 lg:col-span-6 lg:border-r lg:border-[#e4e4e4] lg:py-24">
              <p className="text-[10px] tracking-[0.24em] text-[#66625c] uppercase">
                SenSz · Autumn / Winter Campaign
              </p>
              <h2 className="mt-3 text-[38px] font-normal leading-[1.06] tracking-[-0.02em] text-[#151413] md:text-[52px]">
                Engineered silhouettes. Styled head to toe.
              </h2>
              <p className="mt-5 max-w-md text-[13px] leading-relaxed text-[#66625c]">
                Every SenSz release pairs 460–500gsm heavyweight fleece and washed
                jersey with architectural court footwear. Bundle any 3-piece runway
                look for an instant 10% studio saving.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="inline-flex min-h-[50px] items-center gap-3 bg-[#151413] px-7 text-xs font-medium text-white transition-opacity hover:opacity-90"
                >
                  <span>Shop the Archive</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cart"
                  className="inline-flex min-h-[50px] items-center border border-[#151413] bg-white px-7 text-xs font-medium text-[#151413] transition-colors hover:bg-[#151413] hover:text-white"
                >
                  View Styling Bag
                </Link>
              </div>
            </div>

            <div className="relative flex min-h-[420px] items-end justify-center overflow-hidden bg-[#f7f7f6] pt-10 lg:col-span-6">
              <img
                src={campaignLook.model_image_url}
                alt={campaignLook.title}
                className="h-[460px] object-contain object-bottom drop-shadow-[0_24px_40px_rgba(0,0,0,0.14)]"
              />
              <span className="absolute bottom-5 right-6 text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                {campaignLook.title} · SenSz 2027
              </span>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 6: New Arrivals (4-Column Direct-to-PDP Cards) */}
      <section className="border-b border-[#e4e4e4] bg-white py-16 md:py-20">
        <div className="mx-auto max-w-[1600px] px-6 md:px-14">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-[10px] tracking-[0.22em] text-[#66625c] uppercase">
                Latest Drops
              </p>
              <h2 className="mt-2 text-[34px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[42px]">
                Featured Releases.
              </h2>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#151413] underline-offset-4 hover:underline"
            >
              Explore all {data.products.length} pieces
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                className="group flex flex-col border-t border-[#c8c8c8] pt-4"
              >
                <div className="relative flex aspect-[4/5] items-center justify-center bg-[#f7f7f6] p-6">
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 text-[10px] tracking-[0.14em] text-[#66625c] uppercase">
                    {product.category?.name}
                  </span>
                </div>
                <div className="mt-3.5 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] tracking-[0.14em] text-[#66625c] uppercase">
                      {product.subtitle || 'SenSz'}
                    </p>
                    <h3 className="mt-0.5 text-[13px] font-medium text-[#151413] group-hover:underline">
                      {product.name}
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-[#151413]">
                    ${product.price.toFixed(2)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7: Editorial Journal Preview (SEO / GEO / AEO Content Hub) */}
      {data.posts && data.posts.length > 0 && (
        <section className="border-b border-[#e4e4e4] bg-white py-16 md:py-20">
          <div className="mx-auto max-w-[1600px] px-6 md:px-14">
            <div className="mb-10 flex items-end justify-between">
              <div>
                <p className="text-[10px] tracking-[0.22em] text-[#66625c] uppercase">
                  Editorial Journal · Fit Guides &amp; Craftsmanship
                </p>
                <h2 className="mt-2 text-[34px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[42px]">
                  From The Journal.
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#151413] underline-offset-4 hover:underline"
              >
                Read all stories
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {data.posts.slice(0, 3).map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col justify-between border-t border-[#c8c8c8] pt-5"
                >
                  <div>
                    <div className="flex aspect-[4/3] items-center justify-center bg-[#f7f7f6] p-6">
                      {post.cover_image && (
                        <img
                          src={post.cover_image}
                          alt={post.title}
                          className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <p className="mt-4 text-[10px] tracking-[0.18em] text-[#66625c] uppercase">
                      {post.category} · {post.reading_time} min read
                    </p>
                    <h3 className="mt-1.5 text-lg font-normal leading-snug text-[#151413] group-hover:underline">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#66625c]">
                      {post.excerpt}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#151413]">
                    Read story <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 8: AEO / GEO Direct-Answer FAQ Knowledge Hub */}
      <AeoFaqSection />

      {/* SECTION 9: Private Drop Access Newsletter */}
      <section className="border-b border-[#e4e4e4] bg-[#f7f7f6] py-16">
        <div className="mx-auto flex max-w-2xl flex-col items-center px-6 text-center">
          <p className="text-[10px] tracking-[0.24em] text-[#66625c] uppercase">
            Private Access
          </p>
          <h2 className="mt-2 text-[28px] font-normal tracking-[-0.02em] text-[#151413] md:text-[34px]">
            Early access to SenSz Runway drops.
          </h2>
          <p className="mt-2 text-xs text-[#66625c]">
            Join the studio list for lookbook previews and use code <strong className="text-[#151413]">SENSZ10</strong> for 10% off your first bag.
          </p>

          {subscribed ? (
            <p className="mt-6 border border-[#151413] bg-white px-6 py-3 text-xs font-medium text-[#151413]">
              You&apos;re on the SenSz private drop list.
            </p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (email.trim()) setSubscribed(true);
              }}
              className="mt-6 flex w-full max-w-md gap-2"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 border border-[#c8c8c8] bg-white px-4 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
              />
              <button
                type="submit"
                className="cursor-pointer bg-[#151413] px-6 text-xs font-medium text-white hover:opacity-90"
              >
                Join
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Flagship SenSz Footer */}
      <footer className="bg-[#151413] py-16 text-white">
        <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-10 px-6 md:grid-cols-4 md:px-14">
          <div className="md:col-span-2">
            <span className="inline-flex items-baseline gap-1 text-[24px] font-semibold tracking-[-0.045em]">
              SenSz
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-white/65">
              Contemporary streetwear and architectural runway commerce built on
              Next.js and Laravel. Interactive 3D lookbook, The Rail studio, full
              PDP, cart, checkout, and real-time admin dashboard.
            </p>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-white/50 uppercase">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-white/80">
              <li>
                <Link href="/#runway" className="hover:text-white hover:underline">
                  Try the Look — Runway
                </Link>
              </li>
              <li>
                <Link href="/#the-rail" className="hover:text-white hover:underline">
                  The Rail Studio
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-white hover:underline">
                  Shop All Pieces
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-white hover:underline">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-white hover:underline">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-white/50 uppercase">
              Account &amp; Admin
            </p>
            <ul className="mt-4 space-y-2.5 text-xs text-white/80">
              <li>
                <Link href="/admin" className="hover:text-white hover:underline">
                  SenSz Admin Panel
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white hover:underline">
                  Sign In / Register
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-white hover:underline">
                  Order History
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-12 flex max-w-[1600px] flex-col items-center justify-between gap-2 border-t border-white/10 px-6 pt-6 text-[10px] tracking-[0.18em] text-white/45 uppercase md:flex-row md:px-14">
          <span>© 2027 SenSz. ALL RIGHTS RESERVED.</span>
          <span>NEXT.JS + LARAVEL FULL-STACK COMMERCE</span>
        </div>
      </footer>
    </main>
  );
}
