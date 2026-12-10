'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  Layers,
  Sparkles,
  ShoppingCart,
  Users,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  LogOut,
  Search,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useStore } from '@/context/StoreContext';
import type {
  BlogPost,
  Category,
  DashboardStats,
  Look,
  Order,
  Product,
  User,
} from '@/lib/types';
import { ProductModal } from '@/components/admin/ProductModal';
import { LookModal } from '@/components/admin/LookModal';

type AdminTab =
  | 'overview'
  | 'products'
  | 'looks'
  | 'categories'
  | 'journal'
  | 'orders'
  | 'customers';

export default function AdminDashboardPage() {
  const { user, authLoading, login, logout } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loginEmail, setLoginEmail] = useState('admin@sensz.store');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [looks, setLooks] = useState<Look[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<User[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('Editorial');
  const [newPostExcerpt, setNewPostExcerpt] = useState('');
  const [newPostAeo, setNewPostAeo] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  const [productSearch, setProductSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Modals
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(
    undefined
  );
  const [editingLook, setEditingLook] = useState<Look | null | undefined>(
    undefined
  );
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [dRes, pRes, cRes, lRes, oRes, uRes, bRes] = await Promise.all([
        api.adminDashboard(),
        api.adminProducts(),
        api.adminCategories(),
        api.adminLooks(),
        api.adminOrders(),
        api.adminCustomers(),
        api.adminPosts(),
      ]);
      setStats(dRes);
      setProducts(pRes.products);
      setCategories(cRes.categories);
      setLooks(lRes.looks);
      setOrders(oRes.orders);
      setCustomers(uRes.customers);
      setPosts(bRes.posts);
    } catch {
      // ignore if token invalid
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAll();
    }
  }, [user, loadAll]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const loggedIn = await login(loginEmail, loginPassword);
      if (loggedIn.role !== 'admin') {
        setLoginError('This account does not have administrator privileges.');
      }
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleToggleRail = async (product: Product) => {
    await api.adminUpdateProduct(product.id, { on_rail: !product.on_rail });
    loadAll();
  };

  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Delete this product permanently?')) return;
    await api.adminDeleteProduct(id);
    loadAll();
  };

  const handleDeleteLook = async (id: number) => {
    if (!confirm('Delete this editorial look?')) return;
    await api.adminDeleteLook(id);
    loadAll();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    await api.adminCreateCategory({
      name: newCategoryName.trim(),
      description: newCategoryDesc.trim(),
    });
    setNewCategoryName('');
    setNewCategoryDesc('');
    loadAll();
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Delete this category and its products?')) return;
    await api.adminDeleteCategory(id);
    loadAll();
  };

  const handleOrderStatusChange = async (
    orderId: number,
    status: Order['status']
  ) => {
    await api.adminUpdateOrderStatus(orderId, status);
    loadAll();
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EAEAE6]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-black/15 border-t-[#111111]" />
      </div>
    );
  }

  // Admin Login Gate
  if (!user || user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111111] px-6 py-12 text-white">
        <div className="w-full max-w-md border border-white/15 bg-[#1A1A19] p-8 shadow-2xl">
          <p className="text-[10px] font-semibold tracking-[0.26em] text-white/60 uppercase">
            SenSz STUDIO CONTROL
          </p>
          <h1 className="mt-2 text-3xl font-normal tracking-[-0.02em]">
            SenSz Admin Panel
          </h1>
          <p className="mt-2 text-xs text-white/60">
            Manage products, The Rail, Editorial Lookbooks, Categories, Orders
            &amp; Customers via Laravel Sanctum API.
          </p>

          {loginError && (
            <div className="mt-4 border border-[#C81D25]/40 bg-[#C81D25]/15 px-3.5 py-2.5 text-xs text-[#ff8a90]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                Admin Email
              </label>
              <input
                required
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full border border-white/15 bg-[#111111] px-3.5 py-2.5 text-xs text-white focus:border-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] font-semibold tracking-[0.18em] text-white/70 uppercase">
                Password
              </label>
              <input
                required
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full border border-white/15 bg-[#111111] px-3.5 py-2.5 text-xs text-white focus:border-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full cursor-pointer bg-[#C81D25] py-3.5 text-[10px] font-semibold tracking-[0.24em] text-white uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loggingIn ? 'Authenticating...' : 'Enter Admin Panel'}
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-white/50">
            <span>Demo: admin@sensz.store / admin123</span>
            <Link href="/" className="text-white underline">
              Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(productSearch.toLowerCase())
  );

  const filteredOrders =
    orderStatusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'products',
      label: 'Products & Rail',
      icon: <Package className="h-4 w-4" />,
      badge: products.length,
    },
    {
      id: 'looks',
      label: 'Lookbooks',
      icon: <Sparkles className="h-4 w-4" />,
      badge: looks.length,
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: <Layers className="h-4 w-4" />,
      badge: categories.length,
    },
    {
      id: 'journal',
      label: 'Journal & SEO',
      icon: <FileText className="h-4 w-4" />,
      badge: posts.length,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ShoppingCart className="h-4 w-4" />,
      badge: stats?.kpis.pending_orders || 0,
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: <Users className="h-4 w-4" />,
      badge: customers.length,
    },
  ];

  return (
    <div className="flex min-h-screen bg-[#F3F2EE] text-[#111111]">
      {/* Left Luxury Dark Sidebar */}
      <aside className="sticky top-0 flex h-screen w-64 flex-shrink-0 flex-col justify-between bg-[#111111] px-5 py-7 text-[#EAEAE6]">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 pb-5">
            <div>
              <span className="inline-flex items-baseline gap-1 text-[20px] font-semibold tracking-[-0.04em]">
                SenSz
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              <span className="mt-0.5 block text-[9px] tracking-[0.22em] text-white/55 uppercase">
                Runway Admin
              </span>
            </div>
          </div>

          <nav className="mt-6 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xs px-3.5 py-2.5 text-xs font-medium transition-colors ${
                  tab === item.id
                    ? 'bg-white text-[#111111]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      tab === item.id
                        ? 'bg-[#111111] text-white'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/10 pt-5">
          <Link
            href="/"
            className="flex w-full items-center justify-between border border-white/20 px-3.5 py-2.5 text-[10px] font-semibold tracking-[0.18em] text-white uppercase hover:bg-white hover:text-[#111111] transition-colors"
          >
            <span>Live Storefront</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            onClick={logout}
            className="flex w-full cursor-pointer items-center gap-2 px-3.5 py-2 text-[11px] text-white/60 hover:text-[#ff8a90]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out ({user.name.split(' ')[0]})
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10">
        {/* Top Bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#6B6A66] uppercase">
              Laravel 12 + Next.js Administration
            </p>
            <h1 className="mt-1 font-[var(--font-serif)] text-3xl font-medium capitalize text-[#111111]">
              {tab === 'overview' ? 'Atelier Overview' : tab}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {tab === 'products' && (
              <button
                onClick={() => setEditingProduct(null)}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#111111] px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white uppercase hover:bg-[#C81D25]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Product
              </button>
            )}
            {tab === 'looks' && (
              <button
                onClick={() => setEditingLook(null)}
                className="inline-flex cursor-pointer items-center gap-2 bg-[#111111] px-5 py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white uppercase hover:bg-[#C81D25]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Editorial Look
              </button>
            )}
          </div>
        </div>

        {loadingData && !stats ? (
          <div className="flex py-24 items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-black/15 border-t-[#111111]" />
          </div>
        ) : (
          <>
            {/* TAB 1: OVERVIEW */}
            {tab === 'overview' && stats && (
              <div className="space-y-8">
                {/* KPI Cards */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="border border-black/10 bg-white p-6">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#6B6A66] uppercase">
                      Total Revenue
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-[#111111]">
                      ${stats.kpis.total_revenue.toLocaleString()}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B6A66]">
                      Excluding cancelled orders
                    </p>
                  </div>

                  <div className="border border-black/10 bg-white p-6">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#6B6A66] uppercase">
                      Total Orders
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-[#111111]">
                      {stats.kpis.total_orders}
                    </p>
                    <p className="mt-1 text-[11px] text-[#C81D25]">
                      {stats.kpis.pending_orders} pending fulfillment
                    </p>
                  </div>

                  <div className="border border-black/10 bg-white p-6">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#6B6A66] uppercase">
                      Catalog &amp; The Rail
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-[#111111]">
                      {stats.kpis.total_products}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B6A66]">
                      {stats.kpis.rail_products} hanging on The Rail ·{' '}
                      {stats.kpis.total_looks} Looks
                    </p>
                  </div>

                  <div className="border border-black/10 bg-white p-6">
                    <p className="text-[10px] font-semibold tracking-[0.22em] text-[#6B6A66] uppercase">
                      Registered Clients
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-[#111111]">
                      {stats.kpis.total_customers}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B6A66]">
                      Across {stats.kpis.total_categories} categories
                    </p>
                  </div>
                </div>

                {/* Recent Orders & Low Stock */}
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
                  <div className="border border-black/10 bg-white p-6 xl:col-span-8">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">
                        Recent Orders
                      </h2>
                      <button
                        onClick={() => setTab('orders')}
                        className="cursor-pointer text-[10px] font-semibold tracking-[0.18em] text-[#C81D25] uppercase"
                      >
                        Manage All →
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-black/10 text-[10px] tracking-[0.16em] text-[#6B6A66] uppercase">
                            <th className="py-2.5">Order</th>
                            <th className="py-2.5">Client</th>
                            <th className="py-2.5">Status</th>
                            <th className="py-2.5 text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-black/5">
                          {stats.recent_orders.map((order) => (
                            <tr key={order.id}>
                              <td className="py-3 font-semibold">
                                {order.order_number}
                              </td>
                              <td className="py-3">
                                <p className="font-medium">
                                  {order.customer_name}
                                </p>
                                <p className="text-[10px] text-[#6B6A66]">
                                  {order.city}, {order.country}
                                </p>
                              </td>
                              <td className="py-3">
                                <span className="rounded-full bg-[#EAEAE6] px-2.5 py-1 text-[10px] font-semibold uppercase">
                                  {order.status}
                                </span>
                              </td>
                              <td className="py-3 text-right font-semibold">
                                ${order.total.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="border border-black/10 bg-white p-6 xl:col-span-4">
                    <div className="mb-4 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-[#C81D25]" />
                      <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">
                        Low Stock Alerts
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {stats.low_stock_products.length === 0 ? (
                        <p className="text-xs text-[#6B6A66]">
                          All inventory levels healthy.
                        </p>
                      ) : (
                        stats.low_stock_products.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between border-b border-black/5 pb-2.5 text-xs"
                          >
                            <div className="flex items-center gap-2.5">
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="h-10 w-8 object-cover"
                              />
                              <div>
                                <p className="font-semibold">{p.name}</p>
                                <p className="text-[10px] text-[#6B6A66]">
                                  {p.category?.name}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-[#C81D25]">
                              {p.stock} left
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: PRODUCTS & THE RAIL */}
            {tab === 'products' && (
              <div className="space-y-5">
                <div className="relative max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B6A66]" />
                  <input
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search products or SKU..."
                    className="w-full border border-black/15 bg-white py-2.5 pl-9 pr-3 text-xs focus:border-[#111111] focus:outline-none"
                  />
                </div>

                <div className="overflow-x-auto border border-black/10 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/10 bg-[#EAEAE6]/60 text-[10px] tracking-[0.16em] text-[#6B6A66] uppercase">
                        <th className="px-4 py-3">Product</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Price</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">On The Rail</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#F3F2EE]/60">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image_url}
                                alt={p.name}
                                className="h-12 w-9 flex-shrink-0 object-cover"
                              />
                              <div>
                                <p className="font-semibold text-[#111111]">
                                  {p.name}
                                </p>
                                <p className="text-[10px] text-[#6B6A66]">
                                  {p.sku}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#444340]">
                            {p.category?.name}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            ${p.price.toFixed(0)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={
                                p.stock <= 8
                                  ? 'font-bold text-[#C81D25]'
                                  : 'text-[#111111]'
                              }
                            >
                              {p.stock}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleToggleRail(p)}
                              className={`cursor-pointer rounded-full px-3 py-1 text-[10px] font-semibold tracking-wider uppercase transition-colors ${
                                p.on_rail
                                  ? 'bg-[#111111] text-white'
                                  : 'bg-[#EAEAE6] text-[#6B6A66] hover:bg-black/15'
                              }`}
                            >
                              {p.on_rail ? 'On Rail ✓' : 'Off Rail'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                onClick={() => setEditingProduct(p)}
                                className="cursor-pointer p-1.5 text-[#444340] hover:text-[#111111]"
                                title="Edit"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="cursor-pointer p-1.5 text-[#6B6A66] hover:text-[#C81D25]"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 3: EDITORIAL LOOKBOOKS */}
            {tab === 'looks' && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {looks.map((look) => (
                  <div
                    key={look.id}
                    className="flex gap-5 border border-black/10 bg-white p-5"
                  >
                    <img
                      src={look.model_image_url}
                      alt={look.title}
                      className="h-44 w-32 flex-shrink-0 object-cover object-top"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#6B6A66] uppercase">
                          {look.season}
                        </p>
                        <h3 className="mt-1 font-[var(--font-serif)] text-xl font-medium">
                          {look.title}
                        </h3>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {look.products.map((p) => (
                            <span
                              key={p.id}
                              className="bg-[#EAEAE6] px-2 py-1 text-[10px] font-medium"
                            >
                              {p.name} (€{p.price})
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="mt-4 flex gap-3">
                        <button
                          onClick={() => setEditingLook(look)}
                          className="cursor-pointer border border-[#111111] px-4 py-1.5 text-[10px] font-semibold tracking-[0.18em] uppercase hover:bg-[#111111] hover:text-white"
                        >
                          Edit Look
                        </button>
                        <button
                          onClick={() => handleDeleteLook(look.id)}
                          className="cursor-pointer border border-black/15 px-3 py-1.5 text-[10px] font-semibold tracking-[0.18em] text-[#C81D25] uppercase hover:border-[#C81D25]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: CATEGORIES */}
            {tab === 'categories' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={handleCreateCategory}
                  className="h-fit space-y-4 border border-black/10 bg-white p-6 lg:col-span-4"
                >
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">
                    Add Category
                  </h2>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                      Name *
                    </label>
                    <input
                      required
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="e.g. Tailoring"
                      className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10px] font-semibold tracking-[0.16em] text-[#444340] uppercase">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={newCategoryDesc}
                      onChange={(e) => setNewCategoryDesc(e.target.value)}
                      className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full cursor-pointer bg-[#111111] py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white uppercase hover:bg-[#C81D25]"
                  >
                    Create Category
                  </button>
                </form>

                <div className="border border-black/10 bg-white lg:col-span-8">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-black/10 bg-[#EAEAE6]/60 text-[10px] tracking-[0.16em] text-[#6B6A66] uppercase">
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Slug</th>
                        <th className="px-4 py-3">Products</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {categories.map((cat) => (
                        <tr key={cat.id}>
                          <td className="px-4 py-3 font-semibold">{cat.name}</td>
                          <td className="px-4 py-3 text-[#6B6A66]">
                            {cat.slug}
                          </td>
                          <td className="px-4 py-3">{cat.products_count ?? 0}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="cursor-pointer text-[#6B6A66] hover:text-[#C81D25]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 4B: JOURNAL & SEO / AEO */}
            {tab === 'journal' && (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newPostTitle.trim() || !newPostContent.trim()) return;
                    await api.adminCreatePost({
                      title: newPostTitle.trim(),
                      category: newPostCategory,
                      excerpt: newPostExcerpt.trim() || newPostTitle.trim(),
                      aeo_summary: newPostAeo.trim(),
                      content: newPostContent.trim(),
                      meta_title: `${newPostTitle.trim()} | SenSz Journal`,
                      meta_description: newPostExcerpt.trim().slice(0, 160),
                    });
                    setNewPostTitle('');
                    setNewPostExcerpt('');
                    setNewPostAeo('');
                    setNewPostContent('');
                    loadAll();
                  }}
                  className="h-fit space-y-3.5 border border-black/10 bg-white p-6 lg:col-span-5"
                >
                  <h2 className="text-xs font-semibold tracking-[0.2em] uppercase">
                    Publish SEO / AEO Article
                  </h2>
                  <input
                    required
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    placeholder="Article headline *"
                    className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <select
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value)}
                    className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  >
                    <option value="Editorial">Editorial</option>
                    <option value="Craftsmanship">Craftsmanship</option>
                    <option value="Runway">Runway</option>
                    <option value="Fit Guide">Fit Guide</option>
                    <option value="Culture">Culture</option>
                  </select>
                  <input
                    required
                    value={newPostExcerpt}
                    onChange={(e) => setNewPostExcerpt(e.target.value)}
                    placeholder="SEO Meta Description / Excerpt *"
                    className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={newPostAeo}
                    onChange={(e) => setNewPostAeo(e.target.value)}
                    placeholder="AEO / GEO Direct-Answer Summary (cited by AI search engines)"
                    className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <textarea
                    required
                    rows={4}
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Article body (use ## for section headings) *"
                    className="w-full border border-black/15 px-3 py-2 text-xs focus:border-[#111111] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full cursor-pointer bg-[#111111] py-2.5 text-[10px] font-semibold tracking-[0.2em] text-white uppercase hover:opacity-90"
                  >
                    Publish to Journal
                  </button>
                </form>

                <div className="space-y-3 lg:col-span-7">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="flex items-start justify-between gap-4 border border-black/10 bg-white p-5"
                    >
                      <div>
                        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#6B6A66] uppercase">
                          {post.category} · {post.reading_time} min read
                        </p>
                        <h3 className="mt-1 text-sm font-semibold text-[#111111]">
                          {post.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs text-[#6B6A66]">
                          {post.aeo_summary || post.excerpt}
                        </p>
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="mt-2 inline-block text-[11px] font-medium underline"
                        >
                          View live article ↗
                        </Link>
                      </div>
                      <button
                        onClick={async () => {
                          if (!confirm('Delete this article?')) return;
                          await api.adminDeletePost(post.id);
                          loadAll();
                        }}
                        className="cursor-pointer p-1.5 text-[#6B6A66] hover:text-red-600"
                        title="Delete article"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: ORDERS */}
            {tab === 'orders' && (
              <div className="space-y-5">
                <div className="flex flex-wrap gap-2">
                  {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(
                    (st) => (
                      <button
                        key={st}
                        onClick={() => setOrderStatusFilter(st)}
                        className={`cursor-pointer border px-4 py-2 text-[10px] font-semibold tracking-[0.18em] uppercase ${
                          orderStatusFilter === st
                            ? 'border-[#111111] bg-[#111111] text-white'
                            : 'border-black/15 bg-white text-[#444340]'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>

                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="border border-black/10 bg-white p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-4">
                        <div>
                          <span className="text-sm font-bold">
                            {order.order_number}
                          </span>
                          <span className="ml-3 text-xs text-[#6B6A66]">
                            {order.customer_name} · {order.customer_email}
                          </span>
                          <p className="mt-0.5 text-[11px] text-[#6B6A66]">
                            {order.shipping_address}, {order.city},{' '}
                            {order.country}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatusChange(
                                order.id,
                                e.target.value as Order['status']
                              )
                            }
                            className="cursor-pointer border border-black/20 bg-[#F3F2EE] px-3 py-1.5 text-[11px] font-semibold uppercase"
                          >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <span className="text-base font-bold">
                            €{order.total.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 space-y-2">
                        {order.items.map((it) => (
                          <div
                            key={it.id}
                            className="flex items-center justify-between text-xs text-[#444340]"
                          >
                            <span>
                              {it.product_name} (Size {it.size}) × {it.quantity}
                            </span>
                            <span className="font-semibold text-[#111111]">
                              €{it.line_total.toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 6: CUSTOMERS */}
            {tab === 'customers' && (
              <div className="border border-black/10 bg-white">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-black/10 bg-[#EAEAE6]/60 text-[10px] tracking-[0.16em] text-[#6B6A66] uppercase">
                      <th className="px-5 py-3">Client Name</th>
                      <th className="px-5 py-3">Email</th>
                      <th className="px-5 py-3">Phone</th>
                      <th className="px-5 py-3">Orders</th>
                      <th className="px-5 py-3 text-right">Lifetime Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="px-5 py-3.5 font-semibold">{c.name}</td>
                        <td className="px-5 py-3.5 text-[#444340]">{c.email}</td>
                        <td className="px-5 py-3.5 text-[#6B6A66]">
                          {c.phone || '—'}
                        </td>
                        <td className="px-5 py-3.5">{c.orders_count ?? 0}</td>
                        <td className="px-5 py-3.5 text-right font-semibold">
                          €{Number(c.orders_sum_total || 0).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {editingProduct !== undefined && (
        <ProductModal
          product={editingProduct}
          categories={categories}
          onClose={() => setEditingProduct(undefined)}
          onSaved={() => {
            setEditingProduct(undefined);
            loadAll();
          }}
        />
      )}

      {editingLook !== undefined && (
        <LookModal
          look={editingLook}
          allProducts={products}
          onClose={() => setEditingLook(undefined)}
          onSaved={() => {
            setEditingLook(undefined);
            loadAll();
          }}
        />
      )}
    </div>
  );
}
