'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Lock, ArrowLeft, CreditCard, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { api } from '@/lib/api';
import type { Order } from '@/lib/types';

export default function CheckoutPage() {
  const { items, subtotal, clearCart, user } = useStore();
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_email: user?.email || '',
    customer_phone: user?.phone || '',
    shipping_address: user?.address || '',
    city: 'New York',
    country: 'United States',
    postal_code: '10012',
    payment_method: 'card',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const shippingCost = subtotal >= 350 || subtotal === 0 ? 0 : 18;
  const total = subtotal + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setError(null);
    setSubmitting(true);
    try {
      const res = await api.createOrder({
        ...form,
        items: items.map((i) => ({
          product_id: i.product.id,
          size: i.size,
          quantity: i.quantity,
        })),
      });
      setPlacedOrder(res.order);
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <main className="mx-auto max-w-2xl bg-white px-6 py-20 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#151413]" strokeWidth={1.5} />
        <p className="mt-5 text-[10px] font-semibold tracking-[0.24em] text-[#66625c] uppercase">
          SenSz Order Confirmed
        </p>
        <h1 className="mt-2 text-[36px] font-normal tracking-[-0.02em] text-[#151413]">
          Thank you, {placedOrder.customer_name}.
        </h1>
        <p className="mt-3 text-xs text-[#66625c]">
          Order <strong className="text-[#151413]">{placedOrder.order_number}</strong> has been
          recorded in the SenSz Laravel backend and is now queued for fulfillment.
        </p>

        <div className="mt-8 border border-[#e4e4e4] bg-[#f7f7f6] p-7 text-left">
          <div className="flex justify-between border-b border-[#e4e4e4] pb-3 text-xs">
            <span className="text-[#66625c]">Order Reference</span>
            <span className="font-semibold text-[#151413]">{placedOrder.order_number}</span>
          </div>
          <div className="divide-y divide-[#e4e4e4] py-3">
            {placedOrder.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2.5 text-xs">
                <span className="text-[#151413]">
                  {item.product_name} · Size {item.size} × {item.quantity}
                </span>
                <span className="font-medium text-[#151413]">
                  ${item.line_total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-[#e4e4e4] pt-3 text-sm font-medium text-[#151413]">
            <span>Total Paid</span>
            <span>${placedOrder.total.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="bg-[#151413] px-7 py-3.5 text-xs font-medium text-white"
          >
            Back to Runway
          </Link>
          <Link
            href="/admin"
            className="border border-[#151413] bg-white px-7 py-3.5 text-xs font-medium text-[#151413] hover:bg-[#151413] hover:text-white"
          >
            Inspect in Admin Panel
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white py-12">
      <div className="mx-auto max-w-[1360px] px-6 md:px-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e4e4e4] pb-6">
          <div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-[11px] text-[#66625c] hover:text-[#151413]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Return to bag
            </Link>
            <h1 className="mt-2 text-[36px] font-normal leading-none tracking-[-0.02em] text-[#151413]">
              Checkout.
            </h1>
          </div>

          <div className="hidden items-center gap-4 text-[11px] text-[#66625c] sm:flex">
            <span>01 Bag</span>
            <span>/</span>
            <span className="font-semibold text-[#151413]">02 Shipping &amp; Payment</span>
            <span>/</span>
            <span>03 Confirmation</span>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mt-10 border border-[#e4e4e4] bg-[#f7f7f6] p-14 text-center">
            <p className="text-sm font-medium text-[#151413]">
              Your SenSz shopping bag is empty.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-block bg-[#151413] px-7 py-3 text-xs font-medium text-white"
            >
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Checkout Form */}
            <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
              {error && (
                <div className="border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {error}
                </div>
              )}

              <div>
                <h2 className="text-xs font-semibold tracking-[0.18em] text-[#151413] uppercase">
                  Contact &amp; Delivery
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      Full name *
                    </label>
                    <input
                      required
                      value={form.customer_name}
                      onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      Email address *
                    </label>
                    <input
                      required
                      type="email"
                      value={form.customer_email}
                      onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      Phone number
                    </label>
                    <input
                      value={form.customer_phone}
                      onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      Street address *
                    </label>
                    <input
                      required
                      value={form.shipping_address}
                      onChange={(e) => setForm({ ...form, shipping_address: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      City *
                    </label>
                    <input
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      Country *
                    </label>
                    <input
                      required
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] text-[#66625c]">
                      Postal code
                    </label>
                    <input
                      value={form.postal_code}
                      onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                      className="w-full border border-[#c8c8c8] px-3.5 py-3 text-xs text-[#151413] focus:border-[#151413] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="border-t border-[#e4e4e4] pt-6">
                <h2 className="flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#151413] uppercase">
                  <CreditCard className="h-4 w-4" strokeWidth={1.5} />
                  Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { id: 'card', label: 'Credit Card' },
                    { id: 'apple_pay', label: 'Apple Pay' },
                    { id: 'cod', label: 'Cash on Delivery' },
                  ].map((pm) => (
                    <button
                      type="button"
                      key={pm.id}
                      onClick={() => setForm({ ...form, payment_method: pm.id })}
                      className={`cursor-pointer border py-3 text-xs font-medium transition-colors ${
                        form.payment_method === pm.id
                          ? 'border-[#151413] bg-[#151413] text-white'
                          : 'border-[#c8c8c8] bg-white text-[#151413] hover:border-[#151413]'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2.5 bg-[#151413] text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                <Lock className="h-3.5 w-3.5" />
                {submitting
                  ? 'Processing Order...'
                  : `Complete Order · $${total.toFixed(2)}`}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#66625c]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Encrypted checkout connected live to SenSz Laravel API
              </p>
            </form>

            {/* Right Summary */}
            <aside className="h-fit border border-[#e4e4e4] bg-[#f7f7f6] p-7 lg:col-span-5">
              <p className="text-xs font-semibold tracking-[0.18em] text-[#151413] uppercase">
                Order Summary ({items.length})
              </p>
              <div className="mt-4 divide-y divide-[#e4e4e4]">
                {items.map((item) => (
                  <div
                    key={`${item.product.id}-${item.size}`}
                    className="flex items-center gap-4 py-3.5"
                  >
                    <div className="flex h-16 w-14 flex-shrink-0 items-center justify-center bg-white p-1.5">
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex-1 text-xs">
                      <p className="font-medium text-[#151413]">{item.product.name}</p>
                      <p className="mt-0.5 text-[11px] text-[#66625c]">
                        Size {item.size} × {item.quantity}
                      </p>
                    </div>
                    <p className="text-xs font-medium text-[#151413]">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2.5 border-t border-[#e4e4e4] pt-4 text-xs">
                <div className="flex justify-between text-[#66625c]">
                  <span>Subtotal</span>
                  <span className="text-[#151413]">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#66625c]">
                  <span>Express Courier</span>
                  <span className="text-[#151413]">
                    {shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#e4e4e4] pt-3 text-base font-medium text-[#151413]">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
