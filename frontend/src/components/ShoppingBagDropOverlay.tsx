'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/context/StoreContext';

export function ShoppingBagDropOverlay() {
  const { activeDrop } = useStore();

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] flex items-end justify-center pb-8">
      <AnimatePresence mode="wait">
        {activeDrop && (
          <motion.div
            key={activeDrop.id}
            initial={{ opacity: 0, y: 180 }}
            animate={{
              opacity: [0, 1, 1, 1, 0],
              y: [180, 0, 0, 14, -4, 0, 160],
              scaleY: [1, 1, 1, 0.93, 1.03, 1, 0.98],
            }}
            exit={{ opacity: 0, y: 180 }}
            transition={{
              duration: 1.7,
              times: [0, 0.18, 0.48, 0.56, 0.64, 0.78, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative flex flex-col items-center"
          >
            {/* Status toast pill matching Runway #bag-status */}
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.92 }}
              animate={{ opacity: [0, 0, 1, 1, 0], y: [10, 10, 0, -4, -10] }}
              transition={{ duration: 1.6, times: [0, 0.42, 0.56, 0.84, 1] }}
              className="mb-3 bg-[#151413] px-5 py-2.5 text-[11px] font-medium tracking-[0.06em] text-white shadow-lg"
            >
              Piece saved to your SenSz bag · {activeDrop.size}
            </motion.div>

            {/* 3D Layered Pure-White SenSz Paper Shopping Bag */}
            <div className="relative h-[220px] w-[200px]">
              <svg
                viewBox="0 0 210 230"
                className="absolute inset-0 z-10 h-full w-full overflow-visible"
              >
                <path
                  d="M 72 68 C 72 16, 138 16, 138 68"
                  fill="none"
                  stroke="#151413"
                  strokeWidth="4.2"
                  strokeLinecap="round"
                />
                <polygon points="22,64 188,64 178,86 32,86" fill="#151413" />
                <polygon points="188,64 198,74 186,216 176,220" fill="#E6E5E2" />
              </svg>

              {/* Dropping Transparent Cut-out Garment */}
              <motion.div
                initial={{ y: -230, scale: 1.05, rotate: -6, opacity: 0 }}
                animate={{
                  y: [-230, -140, 26, 48],
                  scale: [1.05, 0.95, 0.68, 0.56],
                  rotate: [-6, 4, -2, 0],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 0.95,
                  times: [0, 0.22, 0.68, 0.92],
                  ease: [0.33, 1, 0.68, 1],
                }}
                className="absolute left-1/2 top-4 z-20 -ml-[62px] flex h-[150px] w-[124px] items-center justify-center p-2"
              >
                <img
                  src={activeDrop.imageUrl}
                  alt={activeDrop.name}
                  className="max-h-full max-w-full object-contain drop-shadow-lg"
                />
              </motion.div>

              {/* Front Face of SenSz Paper Bag */}
              <div className="absolute inset-x-[20px] bottom-[10px] top-[68px] z-30 flex flex-col items-center justify-center border border-[#d9d9d9] bg-white shadow-[0_24px_50px_rgba(0,0,0,0.16)]">
                <div className="absolute inset-x-0 top-0 h-[10px] border-b border-black/5 bg-[#fafaf9]" />
                <div className="absolute top-[16px] flex w-[84px] justify-between">
                  <span className="h-2 w-2 rounded-full bg-[#151413]" />
                  <span className="h-2 w-2 rounded-full bg-[#151413]" />
                </div>
                <div className="mt-4 text-center">
                  <span className="inline-flex items-baseline gap-0.5 text-[23px] font-semibold tracking-[-0.04em] text-[#151413]">
                    SenSz
                    <span className="h-1.5 w-1.5 rounded-full bg-[#151413]" />
                  </span>
                  <span className="mt-1 block text-[8px] tracking-[0.28em] text-[#66625c] uppercase">
                    RUNWAY EDITION
                  </span>
                </div>
              </div>

              <svg
                viewBox="0 0 210 230"
                className="pointer-events-none absolute inset-0 z-40 h-full w-full overflow-visible"
              >
                <path
                  d="M 65 86 C 65 24, 145 24, 145 86"
                  fill="none"
                  stroke="#151413"
                  strokeWidth="4.8"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
