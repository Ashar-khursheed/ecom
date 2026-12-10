'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X, Send, ArrowUpRight } from 'lucide-react';
import { api } from '@/lib/api';
import type { Product } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  products?: Product[];
}

const QUICK_PROMPTS = [
  'Recommend a complete look',
  'What size hoodie should I pick?',
  'Promo codes & shipping?',
  'Show me footwear',
];

export function StyleConcierge() {
  const { addToCart } = useStore();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [catalog, setCatalog] = useState<Product[]>([]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Welcome to SenSz Studio AI. Ask me about EU 40–46 footwear sizing, 500 GSM heavyweight fleece, 10% Runway look bundles, or outfit pairings.',
    },
  ]);

  useEffect(() => {
    if (!open || catalog.length > 0) return;
    api
      .getProducts()
      .then((res) => setCatalog(res.products || []))
      .catch(() => {});
  }, [open, catalog.length]);

  const replyTo = (prompt: string) => {
    const q = prompt.toLowerCase();
    let text = '';
    let recs: Product[] = [];

    if (q.includes('shoe') || q.includes('foot') || q.includes('sneaker') || q.includes('42')) {
      text =
        'Our court footwear runs true to EU 40–46 (US 7–12). Every pair is $149.00. Here are our signature Runway silhouettes:';
      recs = catalog.filter((p) => p.category?.slug === 'footwear').slice(0, 3);
    } else if (q.includes('size') || q.includes('fit') || q.includes('hoodie')) {
      text =
        'SenSz hoodies (480–500 GSM) and sweatshirts (460 GSM) use a relaxed drop-shoulder boxy block. Take your true size (S–XL) for the Runway drape, or size down for a closer fit.';
      recs = catalog.filter((p) => p.category?.slug === 'hoodies').slice(0, 2);
    } else if (q.includes('promo') || q.includes('ship') || q.includes('discount') || q.includes('code')) {
      text =
        'Use promo code SENSZ10 in your Shopping Bag for 10% off, or bundle any 3-piece Runway look ($547.00 → $492.30). Orders over $350 unlock complimentary express courier shipping worldwide.';
    } else {
      text =
        'For an effortless SenSz monochrome uniform, pair the Air Jordan 12 Retro ($149) with the Reign Graphic Tee ($199) and Starlight Hoodie Black ($199). Tap any piece below to inspect or add to your bag:';
      recs = catalog.slice(0, 3);
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: prompt },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text, products: recs },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    replyTo(input.trim());
    setInput('');
  };

  return (
    <>
      {/* Floating Minimalist Trigger */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-[75] inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#151413] bg-[#151413] px-4 py-3 text-[11px] font-medium tracking-[0.06em] text-white shadow-xl transition-transform hover:scale-105"
        aria-label="Open SenSz AI Style Concierge"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>Ask SenSz AI</span>
      </button>

      {/* Concierge Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 right-6 z-[75] flex h-[500px] w-[min(380px,calc(100vw-32px))] flex-col border border-[#c8c8c8] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#e4e4e4] bg-[#151413] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                <div>
                  <p className="text-xs font-semibold tracking-[0.08em]">SenSz AI Concierge</p>
                  <p className="text-[10px] text-white/60">Instant Fit, Styling &amp; Drops</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="cursor-pointer p-1 text-white/80 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#151413] text-white'
                        : 'border border-[#e4e4e4] bg-[#f7f7f6] text-[#151413]'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 w-full space-y-2">
                      {m.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center justify-between gap-2.5 border border-[#e4e4e4] bg-white p-2"
                        >
                          <Link
                            href={`/product/${prod.slug}`}
                            onClick={() => setOpen(false)}
                            className="flex min-w-0 flex-1 items-center gap-2.5"
                          >
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="h-10 w-10 bg-[#f7f7f6] object-contain p-1"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-medium text-[#151413] hover:underline">
                                {prod.name}
                              </p>
                              <p className="text-[10px] text-[#66625c]">
                                ${prod.price.toFixed(2)}
                              </p>
                            </div>
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(prod, prod.sizes?.[0] || 'M', 1)
                            }
                            className="flex-shrink-0 cursor-pointer bg-[#151413] px-2.5 py-1.5 text-[10px] font-medium text-white"
                          >
                            + Add
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-1.5 border-t border-[#e4e4e4] bg-[#f7f7f6] px-3 py-2">
              {QUICK_PROMPTS.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  onClick={() => replyTo(qp)}
                  className="cursor-pointer rounded-full border border-[#c8c8c8] bg-white px-2.5 py-1 text-[10px] text-[#151413] hover:border-[#151413]"
                >
                  {qp}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#e4e4e4] p-3"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about fit, GSM, or looks..."
                className="flex-1 bg-transparent text-xs text-[#151413] focus:outline-none"
              />
              <button
                type="submit"
                className="flex h-8 w-8 cursor-pointer items-center justify-center bg-[#151413] text-white"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
