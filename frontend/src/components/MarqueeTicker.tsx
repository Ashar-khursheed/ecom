'use client';

import React from 'react';
import { motion } from 'framer-motion';

const ITEMS = [
  'SENSZ RUNWAY 2027',
  '500 GSM ORGANIC FLEECE',
  'BUNDLE ANY 3-PIECE LOOK · SAVE 10%',
  'CODE SENSZ10 FOR 10% OFF',
  'COMPLIMENTARY EXPRESS COURIER OVER $350',
  '30-DAY STUDIO RETURNS',
];

export function MarqueeTicker() {
  const track = [...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="overflow-hidden border-b border-[#e4e4e4] bg-[#151413] py-3 text-white">
      <motion.div
        animate={{ x: ['0%', '-33.333%'] }}
        transition={{ duration: 28, ease: 'linear', repeat: Infinity }}
        className="flex w-max items-center gap-10 whitespace-nowrap text-[10px] font-medium tracking-[0.24em] uppercase"
      >
        {track.map((text, idx) => (
          <span key={idx} className="inline-flex items-center gap-10">
            <span>{text}</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}
