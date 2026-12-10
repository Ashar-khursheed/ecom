'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Minus, Plus, Trash2, Tag, Truck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, cartCount } = useStore();
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const discount = promoApplied ? subtotal * 0.1 : 0;
  const shippingCost = subtotal >= 350 || subtotal === 0 ? 0 : 18;
  const total = Math.max(0, subtotal - discount + shippingCost);
  const remaining = Math.max(0, 350 - subtotal);

  const applyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'SENSZ10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('Try code SENSZ10 for 10% off your studio order.');
    }
  };

  return (
    <main className="min-h-screen bg-white py-12 md:py-16">
      <div className="mx-auto max-w-[1440px] px-6 md:px-14">
        <div className="border-b border-[#e4e4e4] pb-6">
          <p className="text-[10px] tracking-[0.22em] text-[#66625c] uppercase">
            01 · Shopping Bag
          </p>
          <h1 className="mt-2 text-[36px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[46px]">
            Your Bag ({cartCount})
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="mt-12 border border-[#e4e4e4] bg-[#f7f7f6] px-6 py-20 text-center">
            <p className="text-base font-medium text-[#151413]">
              Your SenSz bag is currently empty.
            </p>
            <p className="mt-2 text-xs text-[#66625c]">
              Explore the Runway or browse the Archive to add pieces.
            </p>
            <div className="mt-8 flex justify-center gap-3">
              <Link
                href="/#runway"
                className="bg-[#151413] px-7 py-3.5 text-xs font-medium text-white"
              >
                Explore Runway
              </Link>
              <Link
                href="/shop"
                className="border border-[#151413] bg-white px-7 py-3.5 text-xs font-medium text-[#151413]"
              >
                Shop All
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Bag Line Items */}
            <div className="lg:col-span-8">
              <div className="mb-6 flex items-center gap-3 border border-[#e4e4e4] bg-[#f7f7f6] px-5 py-3.5 text-xs text-[#151413]">
                <Truck className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
                <span>
                  {remaining === 0
                    ? 'You unlocked complimentary express courier shipping.'
                    : `Add $${remaining.toFixed(2)} more to unlock complimentary express courier shipping.`}
                </span>
              </div>

              <div className="divide-y divide-[#e4e4e4] border-y border-[#e4e4e4]">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="grid grid-cols-[88px_1fr] gap-5 py-6 sm:grid-cols-[108px_1fr_auto]"
                  >
                    <Link
                      href={`/product/${item.product.slug}`}
                      className="flex aspect-[4/5] items-center justify-center bg-[#f7f7f6] p-3"
                    >
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </Link>

                    <div className="flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] tracking-[0.16em] text-[#66625c] uppercase">
                          {item.product.subtitle || 'SenSz'}
                        </p>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className="mt-1 inline-block text-sm font-medium text-[#151413] hover:underline"
                        >
                          {item.product.name}
                        </Link>
                        <p className="mt-1 text-xs text-[#66625c]">
                          Size: <strong className="font-medium text-[#151413]">{item.size}</strong>
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-4">
                        <div className="inline-flex items-center border border-[#c8c8c8]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.size, item.quantity - 1)
                            }
                            className="cursor-pointer px-3 py-1.5 hover:bg-[#f7f7f6]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[28px] text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.product.id, item.size, item.quantity + 1)
                            }
                            className="cursor-pointer px-3 py-1.5 hover:bg-[#f7f7f6]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.product.id, item.size)}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#66625c] hover:text-[#151413]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="col-span-2 flex items-center justify-between border-t border-[#f0f0ee] pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                      <span className="text-xs text-[#66625c] sm:hidden">Line total</span>
                      <span className="text-sm font-medium text-[#151413]">
                        ${(item.product.price * item.quantity).toFixed(2)}
                      </span>
                      <span className="hidden text-[11px] text-[#66625c] sm:block">
                        ${item.product.price.toFixed(2)} each
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <aside className="h-fit border border-[#e4e4e4] bg-[#f7f7f6] p-7 lg:col-span-4">
              <h2 className="text-sm font-medium text-[#151413]">Order Summary</h2>

              {/* Promo Code */}
              <form onSubmit={applyPromo} className="mt-5 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#66625c]" />
                  <input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (SENSZ10)"
                    className="w-full border border-[#c8c8c8] bg-white py-2.5 pl-9 pr-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="cursor-pointer border border-[#151413] bg-white px-4 text-xs font-medium text-[#151413] hover:bg-[#151413] hover:text-white"
                >
                  Apply
                </button>
              </form>
              {promoApplied && (
                <p className="mt-2 text-[11px] text-emerald-700">
                  SENSZ10 applied — 10% studio discount active.
                </p>
              )}
              {promoError && (
                <p className="mt-2 text-[11px] text-[#66625c]">{promoError}</p>
              )}

              <div className="mt-6 space-y-3 border-t border-[#e4e4e4] pt-5 text-xs">
                <div className="flex justify-between text-[#66625c]">
                  <span>Subtotal</span>
                  <span className="text-[#151413]">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo (SENSZ10)</span>
                    <span>-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#66625c]">
                  <span>Express Courier</span>
                  <span className="text-[#151413]">
                    {shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#e4e4e4] pt-4 text-base font-medium text-[#151413]">
                  <span>Estimated Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-6 flex min-h-[54px] w-full items-center justify-between bg-[#151413] px-5 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
              >
                <span>Proceed to checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/shop"
                className="mt-3 block text-center text-xs text-[#66625c] underline underline-offset-4 hover:text-[#151413]"
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
