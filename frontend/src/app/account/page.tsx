'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { Order } from '@/lib/types';
import { useStore } from '@/context/StoreContext';

export default function AccountPage() {
  const { user, authLoading } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    api
      .myOrders()
      .then((res) => setOrders(res.orders))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-black/15 border-t-[#111111]" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-6 py-24 text-center">
        <h1 className="font-[var(--font-serif)] text-3xl text-[#111111]">
          Sign In Required
        </h1>
        <p className="mt-2 text-xs text-[#6B6A66]">
          Please sign in to view your MANTO Atelier order history.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block bg-[#111111] px-7 py-3 text-[10px] font-semibold tracking-[0.22em] text-white uppercase"
        >
          Sign In
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F3F2EE] py-14">
      <div className="mx-auto max-w-5xl px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#6B6A66] uppercase">
              Client Profile
            </p>
            <h1 className="mt-1 font-[var(--font-serif)] text-4xl font-medium text-[#111111]">
              {user.name}
            </h1>
            <p className="mt-1 text-xs text-[#6B6A66]">{user.email}</p>
          </div>
          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="bg-[#111111] px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white uppercase hover:bg-[#C81D25]"
            >
              Open Admin Dashboard
            </Link>
          )}
        </div>

        <h2 className="mt-10 text-xs font-semibold tracking-[0.22em] text-[#444340] uppercase">
          Order History ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <div className="mt-4 border border-black/10 bg-[#EAEAE6] p-10 text-center text-xs text-[#6B6A66]">
            You have not placed any orders yet.
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border border-black/10 bg-white p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
                  <div>
                    <span className="text-xs font-bold text-[#111111]">
                      {order.order_number}
                    </span>
                    <span className="ml-3 text-[11px] text-[#6B6A66]">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#EAEAE6] px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#111111] uppercase">
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold">
                      €{order.total.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs text-[#444340]"
                    >
                      <span>
                        {item.product_name} · Size {item.size} × {item.quantity}
                      </span>
                      <span className="font-medium text-[#111111]">
                        €{item.line_total.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
