'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, Minus, Plus } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

interface TheRailSectionProps {
  products: Product[];
}

export function TheRailSection({ products }: TheRailSectionProps) {
  const { addToCart } = useStore();
  const [selected, setSelected] = useState<Product | null>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  if (!products || products.length === 0) return null;

  const openInspect = (product: Product) => {
    setSelected(product);
    const sizes = product.sizes?.length ? product.sizes : ['S', 'L', 'M', 'XL'];
    setSelectedSize(sizes.includes('M') ? 'M' : sizes[0]);
    setQty(1);
    setJustAdded(false);
  };

  const handleAddFromRail = () => {
    if (!selected) return;
    addToCart(selected, selectedSize, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <section
      id="the-rail"
      className="relative overflow-hidden border-b border-[#e4e4e4] bg-[#f7f7f6] py-16 md:py-20"
    >
      <div className="mx-auto max-w-[1600px] px-6 md:px-14">
        {/* Top Editorial Header (immediately visible — zero empty space!) */}
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] tracking-[0.22em] text-[#66625c] uppercase">
              Interactive Studio Rack · {products.length} Pieces
            </p>
            <h2 className="mt-2 text-[38px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[48px]">
              The Rail.
            </h2>
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-[#66625c] md:text-right">
            Hover a piece to sway on the rack. Click any garment to inspect, pick your size, or open its full product page.
          </p>
        </div>

        {/* Interactive Chrome Rail + Hanging Garments */}
        <div className="relative">
          <motion.div
            animate={{
              opacity: selected ? 0.12 : 1,
              filter: selected ? 'blur(4px)' : 'blur(0px)',
              scale: selected ? 0.97 : 1,
            }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className={`relative w-full ${selected ? 'pointer-events-none' : ''}`}
          >
            {/* Brushed Steel Rail Bar */}
            <div className="relative mx-auto h-[5px] w-full rounded-full bg-gradient-to-b from-[#2b2a28] via-[#b5b4b0] to-[#4a4946] shadow-xs">
              <div className="absolute -left-1.5 -top-2 h-5 w-1.5 bg-[#151413]" />
              <div className="absolute -right-1.5 -top-2 h-5 w-1.5 bg-[#151413]" />
            </div>

            {/* Hanging Garments Grid */}
            <div className="grid grid-cols-2 gap-4 pt-0 sm:grid-cols-4 lg:grid-cols-8 lg:gap-3.5">
              {products.map((product) => {
                const isHovered = hoveredId === product.id;

                return (
                  <motion.button
                    key={product.id}
                    type="button"
                    onClick={() => openInspect(product)}
                    onMouseEnter={() => setHoveredId(product.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    style={{ transformOrigin: 'top center' }}
                    animate={
                      isHovered
                        ? {
                            rotate: [0, -2.5, 2.0, -0.9, 0],
                            y: -5,
                            scale: 1.04,
                          }
                        : { rotate: 0, y: 0, scale: 1 }
                    }
                    transition={{
                      rotate: { duration: 1.0, ease: 'easeInOut' },
                      y: { type: 'spring', stiffness: 260, damping: 20 },
                      scale: { type: 'spring', stiffness: 260, damping: 20 },
                    }}
                    className="group relative flex cursor-pointer flex-col items-center focus:outline-none"
                  >
                    {/* Matte Black Hanger SVG */}
                    <svg viewBox="0 0 120 36" className="-mt-[2px] h-7 w-[68%] flex-shrink-0">
                      <path
                        d="M 60 2 C 60 2, 66 2, 66 7.5 C 66 12, 60 13, 60 16"
                        fill="none"
                        stroke="#151413"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 60 15 L 14 32 C 10 33.5, 12 36, 17 35 L 60 21 L 103 35 C 108 36, 110 33.5, 106 32 Z"
                        fill="#151413"
                      />
                    </svg>

                    {/* Crisp White Plinth Card Hanging from Hanger */}
                    <div className="relative -mt-1 flex aspect-[3/4] w-full items-center justify-center border border-[#e4e4e4] bg-white p-3.5 shadow-xs transition-shadow duration-300 group-hover:border-[#151413] group-hover:shadow-md">
                      <img
                        src={product.hanger_image_url || product.image_url}
                        alt={product.name}
                        className="max-h-full max-w-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.1)]"
                      />
                      <motion.div
                        initial={false}
                        animate={{
                          opacity: isHovered ? 1 : 0,
                          scale: isHovered ? 1 : 0.72,
                        }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 flex items-center justify-center bg-white/30"
                      >
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#151413] text-[9px] font-semibold tracking-[0.18em] text-white uppercase">
                          View
                        </span>
                      </motion.div>
                    </div>

                    <div className="mt-2.5 text-center">
                      <p className="line-clamp-1 text-[11px] font-medium text-[#151413]">
                        {product.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#66625c]">
                        ${product.price.toFixed(2)}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Click-to-Inspect Overlay */}
          <AnimatePresence>
            {selected && (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-30 flex items-center justify-center"
              >
                <div className="grid w-full max-w-4xl grid-cols-1 items-center gap-6 border border-[#c8c8c8] bg-white p-6 shadow-2xl md:grid-cols-12 md:p-8">
                  <div className="flex aspect-[4/4.2] items-center justify-center bg-[#f7f7f6] p-6 md:col-span-5">
                    <img
                      src={selected.hanger_image_url || selected.image_url}
                      alt={selected.name}
                      className="max-h-[300px] max-w-full object-contain drop-shadow-lg"
                    />
                  </div>

                  <div className="md:col-span-7">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                        {selected.category?.name || 'SenSz'}
                      </span>
                      <Link
                        href={`/product/${selected.slug}`}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#151413] underline underline-offset-4"
                      >
                        Full product page
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <h3 className="mt-2 text-2xl font-normal tracking-[-0.02em] text-[#151413]">
                      {selected.name}
                    </h3>
                    <p className="mt-1 text-base text-[#151413]">
                      ${selected.price.toFixed(2)}
                    </p>
                    <p className="mt-3 text-xs leading-relaxed text-[#66625c]">
                      {selected.description}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-[#e4e4e4] py-4">
                      <div>
                        <span className="block text-[10px] text-[#66625c] uppercase">Size</span>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {(selected.sizes?.length ? selected.sizes : ['S', 'L', 'M', 'XL']).map(
                            (sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setSelectedSize(sz)}
                                className={`h-8 min-w-[38px] cursor-pointer rounded-[30px] border px-3 text-[11px] ${
                                  selectedSize === sz
                                    ? 'border-[#151413] bg-[#151413] text-white'
                                    : 'border-[#c8c8c8] bg-white text-[#151413]'
                                }`}
                              >
                                {sz}
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] text-[#66625c] uppercase">Qty</span>
                        <div className="mt-2 inline-flex items-center border border-[#c8c8c8]">
                          <button
                            type="button"
                            onClick={() => setQty((q) => Math.max(1, q - 1))}
                            className="cursor-pointer px-2.5 py-1.5 hover:bg-[#f7f7f6]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-3 text-xs font-medium">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty((q) => Math.min(10, q + 1))}
                            className="cursor-pointer px-2.5 py-1.5 hover:bg-[#f7f7f6]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={handleAddFromRail}
                        className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 bg-[#151413] text-xs font-medium text-white"
                      >
                        {justAdded ? (
                          <>
                            <Check className="h-4 w-4" />
                            Added
                          </>
                        ) : (
                          'Add to bag'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelected(null)}
                        className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 border border-[#151413] bg-white text-xs font-medium text-[#151413] hover:bg-[#151413] hover:text-white"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to rail
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
