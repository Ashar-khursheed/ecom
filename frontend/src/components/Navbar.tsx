'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export function Navbar() {
  const pathname = usePathname();
  const { cartCount, setCartOpen, bagPulse, user, logout } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <header className="site-header shopify-section-group-header-group">
      {/* Left: SenSz Architectural Wordmark */}
      <Link
        href="/"
        aria-label="SenSz Runway home"
        className="mr-auto inline-flex items-baseline gap-1 text-[23px] font-semibold tracking-[-0.045em] text-[#151413] transition-opacity hover:opacity-70"
      >
        <span>SenSz</span>
        <span className="h-1.5 w-1.5 rounded-full bg-[#151413]" />
      </Link>

      {/* Center/Right: Runway Inter 600 Navigation */}
      <nav
        aria-label="Main navigation"
        className="hidden items-center gap-7 text-[14px] font-semibold text-[#151413] md:flex"
      >
        <Link
          href="/#runway"
          aria-current={pathname === '/' ? 'page' : undefined}
          className="py-3 underline-offset-4 hover:underline"
        >
          Runway
        </Link>
        <Link
          href="/#the-rail"
          className="py-3 underline-offset-4 hover:underline"
        >
          The Rail
        </Link>
        <Link
          href="/shop"
          aria-current={pathname === '/shop' ? 'page' : undefined}
          className={`py-3 underline-offset-4 hover:underline ${
            pathname === '/shop' ? 'underline' : ''
          }`}
        >
          Shop All
        </Link>
        <Link
          href="/blog"
          aria-current={pathname?.startsWith('/blog') ? 'page' : undefined}
          className={`py-3 underline-offset-4 hover:underline ${
            pathname?.startsWith('/blog') ? 'underline' : ''
          }`}
        >
          Journal
        </Link>
        <Link
          href="/admin"
          className="py-3 underline-offset-4 hover:underline"
        >
          Admin Panel
        </Link>
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('sensz:open-search'))}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#e4e4e4] bg-[#f7f7f6] px-3 py-1.5 text-[11px] font-medium text-[#66625c] transition-colors hover:border-[#151413] hover:text-[#151413]"
          aria-label="Open quick search"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search</span>
          <kbd className="rounded bg-white px-1.5 py-0.5 text-[9px] text-[#151413]">⌘K</kbd>
        </button>
        {user ? (
          <div className="flex items-center gap-5 border-l border-[#e4e4e4] pl-5 text-[13px]">
            <Link
              href="/account"
              className="py-3 text-[#66625c] underline-offset-4 hover:text-[#151413] hover:underline"
            >
              {user.name.split(' ')[0]}
            </Link>
            <button
              onClick={logout}
              className="cursor-pointer py-3 text-[#66625c] hover:text-[#151413]"
            >
              Sign out
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="border-l border-[#e4e4e4] py-3 pl-5 text-[13px] text-[#66625c] underline-offset-4 hover:text-[#151413] hover:underline"
          >
            Sign in
          </Link>
        )}
      </nav>

      {/* Exact Runway Outline Shopping Bag Button */}
      <motion.button
        key={bagPulse}
        animate={bagPulse > 0 ? { scale: [1, 1.18, 0.94, 1] } : undefined}
        transition={{ duration: 0.45 }}
        type="button"
        id="open-bag"
        aria-label="Open styling bag"
        onClick={() => setCartOpen(true)}
        className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-[5px] border-0 bg-transparent p-0 text-[#151413] transition-opacity hover:opacity-70"
      >
        <svg
          width="22"
          height="24"
          viewBox="0 0 24 26"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
          aria-hidden="true"
        >
          <path d="M4 8h16l1 16H3L4 8zM8 8V6a4 4 0 0 1 8 0v2" />
        </svg>
        <span data-cart-count className="text-[10px] font-semibold tabular-nums">
          {cartCount}
        </span>
      </motion.button>

      {/* Mobile Menu Toggle */}
      <button
        type="button"
        onClick={() => setMobileOpen((o) => !o)}
        className="cursor-pointer p-1 text-[#151413] md:hidden"
        aria-label="Toggle menu"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="absolute inset-x-0 top-[68px] z-50 overflow-hidden border-b border-[#e4e4e4] bg-white px-5 py-4 shadow-lg md:hidden"
          >
            <div className="flex flex-col gap-3 text-[13px] font-semibold">
              <Link href="/#runway" onClick={() => setMobileOpen(false)}>
                Runway
              </Link>
              <Link href="/#the-rail" onClick={() => setMobileOpen(false)}>
                The Rail
              </Link>
              <Link href="/shop" onClick={() => setMobileOpen(false)}>
                Shop All
              </Link>
              <Link href="/admin" onClick={() => setMobileOpen(false)}>
                Admin Panel
              </Link>
              {user ? (
                <>
                  <Link href="/account" onClick={() => setMobileOpen(false)}>
                    Account ({user.name})
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="text-left text-[#66625c]"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link href="/login" onClick={() => setMobileOpen(false)}>
                  Sign in
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
