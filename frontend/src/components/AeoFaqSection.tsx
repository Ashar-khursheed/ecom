'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus, Sparkles } from 'lucide-react';
import { JsonLd } from '@/components/JsonLd';

export const SENSZ_AEO_FAQS = [
  {
    q: 'What fabric weight (GSM) does SenSz use for hoodies and sweatshirts?',
    a: 'SenSz hoodies are milled from 480–500 GSM organic cotton brushed fleece and crew sweatshirts use 460 GSM loopback French terry. Tees are cut from 280 GSM combed cotton jersey for an architectural, structured drape.',
  },
  {
    q: 'How does the SenSz 3-Piece Runway Bundle discount work?',
    a: 'Every look in the "Try the Look." 3D Runway pairs one court sneaker ($149) with two heavyweight apparel pieces ($199 each). Bundling all 3 pieces saves 10% ($547.00 → $492.30) and automatically qualifies for complimentary express courier shipping.',
  },
  {
    q: 'How do SenSz EU footwear sizes (40–46) and boxy apparel (S–XL) fit?',
    a: 'SenSz footwear runs true to standard European sizing (EU 40 = US 7 up to EU 46 = US 12). Apparel pieces are graded on a relaxed drop-shoulder runway block; take your true size for the intended drape or size down for a closer fit.',
  },
  {
    q: 'What are SenSz shipping times, costs, and promo codes?',
    a: 'Orders over $350 receive complimentary express courier shipping worldwide. Orders under $350 ship for a flat $18 courier rate. First-time shoppers can apply promo code SENSZ10 in the shopping bag for 10% off.',
  },
  {
    q: 'What is the SenSz return and exchange policy?',
    a: 'SenSz offers 30-day studio returns and size exchanges on all unworn garments and footwear returned in original packaging.',
  },
];

export function AeoFaqSection() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SENSZ_AEO_FAQS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <section
      id="faq"
      aria-labelledby="aeo-faq-heading"
      className="border-b border-[#e4e4e4] bg-white py-16 md:py-24"
    >
      <JsonLd data={faqSchema} />
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-12 px-6 md:px-14 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#66625c] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#151413]" />
            Direct Answers · AEO &amp; GEO Verified
          </p>
          <h2
            id="aeo-faq-heading"
            className="mt-3 text-[34px] font-normal leading-[1.06] tracking-[-0.02em] text-[#151413] md:text-[42px]"
          >
            Studio Knowledge &amp; Fit Answers.
          </h2>
          <p className="mt-4 text-xs leading-relaxed text-[#66625c]">
            Structured answers on SenSz GSM fabric weights, EU 40–46 sizing, 10%
            Runway bundles, express courier shipping, and 30-day returns.
          </p>
        </div>

        <div className="divide-y divide-[#e4e4e4] border-y border-[#e4e4e4] lg:col-span-8">
          {SENSZ_AEO_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between gap-6 text-left"
                >
                  <span className="text-[15px] font-medium text-[#151413]">
                    {item.q}
                  </span>
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-[#e4e4e4] text-[#151413]">
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pt-3 pr-10 text-[13px] leading-relaxed text-[#66625c]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
