'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, Trash2, X, ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function CartDrawer() {
  const {
    items,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeItem,
    subtotal,
    cartCount,
  } = useStore();

  const freeShippingThreshold = 350;
  const remaining = Math.max(0, freeShippingThreshold - subtotal);
  const progress = Math.min(100, (subtotal / freeShippingThreshold) * 100);

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[80] bg-black/35 backdrop-blur-[4px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 300 }}
            className="fixed bottom-0 right-0 top-0 z-[90] flex w-full max-w-md flex-col border-l border-[#d9d9d9] bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#e4e4e4] px-6 py-5">
              <h2 className="text-[22px] font-normal text-[#151413]">
                Your styling bag ({cartCount})
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                className="flex h-11 w-11 cursor-pointer items-center justify-center text-[#151413] hover:opacity-70"
                aria-label="Close styling bag"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="border-b border-[#e4e4e4] bg-[#f7f7f6] px-6 py-3">
              <p className="text-[11px] text-[#66625c]">
                {remaining === 0
                  ? 'Complimentary express courier shipping unlocked.'
                  : `Add $${remaining.toFixed(2)} more for complimentary express shipping.`}
              </p>
              <div className="mt-2 h-[2px] w-full bg-[#e4e4e4]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-[#151413]"
                />
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="text-sm font-medium text-[#151413]">
                    Your SenSz styling bag is empty
                  </p>
                  <p className="mt-2 max-w-[260px] text-xs text-[#66625c]">
                    Choose a size beside any runway piece or explore The Rail to build your look.
                  </p>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="mt-6 cursor-pointer bg-[#151413] px-6 py-3 text-xs font-medium text-white"
                  >
                    Continue exploring
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#ddd]">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-4 py-4"
                    >
                      <div className="flex h-24 w-20 flex-shrink-0 items-center justify-center bg-[#f7f7f6] p-2">
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[13px] font-medium text-[#151413]">
                              {item.product.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#66625c]">
                              Size {item.size}
                            </p>
                          </div>
                          <p className="text-[13px] font-medium text-[#151413]">
                            ${(item.product.price * item.quantity).toFixed(2)}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#c8c8c8] bg-white">
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.quantity - 1
                                )
                              }
                              className="cursor-pointer px-2.5 py-1 text-[#151413] hover:bg-[#f7f7f6]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-[11px] font-medium">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(
                                  item.product.id,
                                  item.size,
                                  item.quantity + 1
                                )
                              }
                              className="cursor-pointer px-2.5 py-1 text-[#151413] hover:bg-[#f7f7f6]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => removeItem(item.product.id, item.size)}
                            className="cursor-pointer p-1 text-[#66625c] hover:text-[#151413]"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#e4e4e4] bg-white px-6 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#66625c]">Subtotal</span>
                  <span className="text-[16px] font-medium text-[#151413]">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#66625c]">
                  Taxes included. Express shipping calculated at checkout.
                </p>

                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="mt-4 flex min-h-[52px] w-full items-center justify-between bg-[#151413] px-5 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
                >
                  <span>Proceed to checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="mt-2.5 flex min-h-[44px] w-full items-center justify-center border border-[#151413] bg-white text-xs font-medium text-[#151413] hover:bg-[#f7f7f6]"
                >
                  View full shopping bag
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
