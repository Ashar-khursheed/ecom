'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Look, Product } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

interface EditorialLookbookProps {
  looks: Look[];
}

export function EditorialLookbook({ looks }: EditorialLookbookProps) {
  const { addToCart, addLookToCart } = useStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});
  const [justAdded, setJustAdded] = useState<Record<number, boolean>>({});
  const [lookBundleAdded, setLookBundleAdded] = useState(false);

  // Floating red circular cursor on the runway stage
  const stageRef = useRef<HTMLDivElement>(null);
  const [cursorPos, setCursorPos] = useState<{
    x: number;
    y: number;
    label: 'PREV' | 'NEXT';
    visible: boolean;
  }>({ x: 0, y: 0, label: 'NEXT', visible: false });

  if (!looks || looks.length === 0) return null;

  const total = looks.length;
  const activeLook = looks[activeIndex];
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const goNext = () => setActiveIndex((i) => (i + 1) % total);
  const goPrev = () => setActiveIndex((i) => (i - 1 + total) % total);

  const getSelectedSize = (product: Product) => {
    if (selectedSizes[product.id]) return selectedSizes[product.id];
    const sizes = product.sizes?.length ? product.sizes : ['M'];
    return sizes.includes('M') ? 'M' : sizes[0];
  };

  const handleAddSingle = (product: Product) => {
    const size = getSelectedSize(product);
    addToCart(product, size, 1);
    setJustAdded((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setJustAdded((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  const handleCompleteLook = () => {
    const entries = activeLook.products.map((p) => ({
      product: p,
      size: getSelectedSize(p),
    }));
    addLookToCart(entries);
    setLookBundleAdded(true);
    setTimeout(() => setLookBundleAdded(false), 1800);
  };

  const lookTotal = activeLook.products.reduce((acc, p) => acc + p.price, 0);

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCursorPos({
      x,
      y,
      label: x < rect.width * 0.42 ? 'PREV' : 'NEXT',
      visible: true,
    });
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width * 0.42) {
      goPrev();
    } else {
      goNext();
    }
  };

  return (
    <section
      id="lookbook"
      className="relative min-h-[calc(100vh-56px)] border-b border-black/[0.08] bg-[#EAEAE6]"
    >
      <div className="mx-auto grid min-h-[calc(100vh-56px)] max-w-[1600px] grid-cols-1 lg:grid-cols-12">
        {/* LEFT COLUMN: 3-Model Editorial Depth-of-Field Runway Carousel */}
        <div
          ref={stageRef}
          onMouseMove={handleStageMouseMove}
          onMouseLeave={() =>
            setCursorPos((c) => ({ ...c, visible: false }))
          }
          onClick={handleStageClick}
          className="relative flex min-h-[540px] cursor-none select-none items-center justify-center overflow-hidden px-4 py-10 lg:col-span-6 lg:min-h-[calc(100vh-56px)] lg:border-r lg:border-black/[0.08]"
        >
          {/* Subtle studio floor gradient */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/[0.06] to-transparent" />

          {/* Floating Signature Red Circular Cursor ("NEXT" / "PREV") */}
          <motion.div
            animate={{
              x: cursorPos.x - 32,
              y: cursorPos.y - 32,
              scale: cursorPos.visible ? 1 : 0,
              opacity: cursorPos.visible ? 1 : 0,
            }}
            transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.4 }}
            className="pointer-events-none absolute left-0 top-0 z-40 hidden h-16 w-16 items-center justify-center rounded-full bg-[#C81D25] text-[10px] font-semibold tracking-[0.2em] text-white shadow-xl lg:flex"
          >
            {cursorPos.label}
          </motion.div>

          {/* 3-Slot Depth Carousel: Left (blurred), Center (crisp hero), Right (blurred) */}
          <div className="relative flex h-[480px] w-full max-w-[680px] items-center justify-center sm:h-[580px] lg:h-[650px]">
            {looks.map((look, index) => {
              let position: 'center' | 'left' | 'right' | 'hidden' = 'hidden';
              if (index === activeIndex) position = 'center';
              else if (index === prevIndex) position = 'left';
              else if (index === nextIndex) position = 'right';

              const animateState =
                position === 'center'
                  ? {
                      x: '0%',
                      scale: 1,
                      opacity: 1,
                      filter: 'blur(0px)',
                      zIndex: 25,
                    }
                  : position === 'left'
                  ? {
                      x: '-62%',
                      scale: 0.72,
                      opacity: 0.65,
                      filter: 'blur(3px)',
                      zIndex: 10,
                    }
                  : position === 'right'
                  ? {
                      x: '62%',
                      scale: 0.72,
                      opacity: 0.65,
                      filter: 'blur(3px)',
                      zIndex: 10,
                    }
                  : {
                      x: '0%',
                      scale: 0.55,
                      opacity: 0,
                      filter: 'blur(6px)',
                      zIndex: 0,
                    };

              return (
                <motion.div
                  key={look.id}
                  initial={false}
                  animate={animateState}
                  transition={{
                    type: 'spring',
                    stiffness: 190,
                    damping: 26,
                    mass: 0.9,
                  }}
                  className="absolute flex h-full w-[62%] max-w-[380px] flex-col items-center justify-center"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[2px] bg-[#E1E0DB] shadow-[0_30px_70px_rgba(0,0,0,0.14)]">
                    <img
                      src={look.model_image_url}
                      alt={look.title}
                      className="h-full w-full object-cover object-top"
                      draggable={false}
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Controls & Look Counter */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute inset-x-6 bottom-5 z-30 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={goPrev}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-[#F3F2EE]/90 text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                aria-label="Previous look"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={goNext}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/15 bg-[#F3F2EE]/90 text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-white"
                aria-label="Next look"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-semibold tracking-[0.24em] text-[#111111] uppercase">
                0{activeIndex + 1} / 0{total}
              </span>
              <div className="flex gap-1.5">
                {looks.map((l, idx) => (
                  <button
                    key={l.id}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 cursor-pointer rounded-full transition-all ${
                      idx === activeIndex
                        ? 'w-6 bg-[#C81D25]'
                        : 'w-1.5 bg-black/25 hover:bg-black/50'
                    }`}
                    aria-label={`Select look ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: "IN THIS LOOK" Editorial Breakdown Panel */}
        <div className="flex flex-col justify-between px-6 py-8 md:px-10 lg:col-span-6 lg:px-12 lg:py-10">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-black/10 pb-5">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.26em] text-[#6B6A66] uppercase">
                IN THIS LOOK
              </p>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeLook.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                >
                  <p className="mt-1 text-[11px] font-medium tracking-[0.2em] text-[#111111] uppercase">
                    {activeLook.season}
                  </p>
                  <h1 className="mt-2 font-[var(--font-serif)] text-2xl font-medium tracking-tight text-[#111111] md:text-3xl">
                    {activeLook.title}
                  </h1>
                </motion.div>
              </AnimatePresence>
            </div>
            <span className="rounded-full border border-black/15 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-[#444340] uppercase">
              AW / 27
            </span>
          </div>

          {/* 3-Piece Product Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLook.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="my-6 grid grid-cols-1 gap-5 sm:grid-cols-3"
            >
              {activeLook.products.map((product) => {
                const sizes = product.sizes?.length
                  ? product.sizes
                  : ['XS', 'S', 'M', 'L'];
                const activeSize = getSelectedSize(product);
                const isAdded = !!justAdded[product.id];

                return (
                  <div
                    key={product.id}
                    className="group flex flex-col justify-between"
                  >
                    <div>
                      {/* Studio Product Frame */}
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E2E1DC]">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        {product.on_rail && (
                          <span className="absolute left-2 top-2 bg-[#EAEAE6]/90 px-2 py-0.5 text-[8px] font-semibold tracking-[0.2em] text-[#111111] uppercase">
                            On Rail
                          </span>
                        )}
                      </div>

                      {/* Info */}
                      <div className="mt-3">
                        <h3 className="line-clamp-1 text-xs font-semibold text-[#111111]">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-[10px] text-[#6B6A66]">
                          {product.fabric_details || product.subtitle}
                        </p>
                        <p className="mt-1.5 text-xs font-semibold text-[#111111]">
                          €{product.price.toFixed(0)}
                        </p>
                      </div>

                      {/* Size Pills */}
                      <div className="mt-3 flex flex-wrap gap-1">
                        {sizes.slice(0, 5).map((sz) => (
                          <button
                            key={sz}
                            onClick={() =>
                              setSelectedSizes((prev) => ({
                                ...prev,
                                [product.id]: sz,
                              }))
                            }
                            className={`h-6 min-w-6 cursor-pointer border px-1.5 text-[9px] font-medium tracking-wider transition-colors ${
                              activeSize === sz
                                ? 'border-[#111111] bg-[#111111] text-white'
                                : 'border-black/15 bg-transparent text-[#444340] hover:border-[#111111]'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Signature Black -> Crimson Red ADD Button */}
                    <button
                      onClick={() => handleAddSingle(product)}
                      className={`mt-3.5 flex w-full cursor-pointer items-center justify-center gap-1.5 py-2.5 text-[10px] font-semibold tracking-[0.22em] text-white uppercase transition-colors duration-200 ${
                        isAdded
                          ? 'bg-[#C81D25]'
                          : 'bg-[#111111] hover:bg-[#C81D25]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        'ADD'
                      )}
                    </button>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Full-Width "COMPLETE THE LOOK" Bar */}
          <div className="border-t border-black/10 pt-5">
            <button
              onClick={handleCompleteLook}
              className={`flex w-full cursor-pointer items-center justify-between px-6 py-4 text-[11px] font-semibold tracking-[0.24em] text-white uppercase transition-colors duration-200 ${
                lookBundleAdded
                  ? 'bg-[#C81D25]'
                  : 'bg-[#111111] hover:bg-[#C81D25]'
              }`}
            >
              <span className="flex items-center gap-2">
                {lookBundleAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    LOOK ADDED TO BAG
                  </>
                ) : (
                  'COMPLETE THE LOOK'
                )}
              </span>
              <span className="text-xs font-bold tracking-[0.14em]">
                €{lookTotal.toFixed(0)}
              </span>
            </button>
            <p className="mt-2.5 text-center text-[10px] tracking-[0.14em] text-[#6B6A66] uppercase">
              Click left or right on the editorial runway to switch looks · Complimentary courier delivery over €350
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
