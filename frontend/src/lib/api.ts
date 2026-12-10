import type {
  BlogPost,
  Category,
  DashboardStats,
  Look,
  Order,
  Product,
  StorefrontPayload,
  User,
} from './types';

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('manto_token');
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const firstError =
      data?.errors && typeof data.errors === 'object'
        ? (Object.values(data.errors)[0] as string[])?.[0]
        : null;
    throw new Error(firstError || data?.message || `Request failed (${res.status})`);
  }

  return data as T;
}

export const api = {
  // Storefront
  getStorefront: () => request<StorefrontPayload>('/storefront'),
  getProducts: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request<{ products: Product[] }>(`/products${qs}`);
  },
  getProductDetail: (slug: string) =>
    request<{ product: Product; related: Product[] }>(`/products/${slug}`),
  getCategories: () => request<{ categories: Category[] }>('/categories'),
  getLooks: () => request<{ looks: Look[] }>('/looks'),
  getPosts: (category?: string) =>
    request<{ posts: BlogPost[] }>(
      `/posts${category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : ''}`
    ),
  getPostDetail: (slug: string) =>
    request<{
      post: BlogPost;
      related_posts: BlogPost[];
      featured_products: Product[];
    }>(`/posts/${slug}`),

  // Auth
  login: (email: string, password: string) =>
    request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) =>
    request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<{ user: User }>('/auth/me'),
  logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),

  // Orders
  createOrder: (payload: {
    customer_name: string;
    customer_email: string;
    customer_phone?: string;
    shipping_address: string;
    city: string;
    country: string;
    postal_code?: string;
    payment_method: string;
    notes?: string;
    items: Array<{ product_id: number; size: string; quantity: number }>;
  }) =>
    request<{ message: string; order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  myOrders: () => request<{ orders: Order[] }>('/my-orders'),

  // Admin
  adminDashboard: () => request<DashboardStats>('/admin/dashboard'),
  adminProducts: (search?: string) =>
    request<{ products: Product[] }>(
      `/admin/products${search ? `?search=${encodeURIComponent(search)}` : ''}`
    ),
  adminCreateProduct: (payload: Partial<Product>) =>
    request<{ product: Product }>('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateProduct: (id: number, payload: Partial<Product>) =>
    request<{ product: Product }>(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteProduct: (id: number) =>
    request<{ message: string }>(`/admin/products/${id}`, {
      method: 'DELETE',
    }),
  adminUploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return request<{ url: string; path: string }>('/admin/upload', {
      method: 'POST',
      body: fd,
    });
  },

  adminCategories: () => request<{ categories: Category[] }>('/admin/categories'),
  adminCreateCategory: (payload: Partial<Category>) =>
    request<{ category: Category }>('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateCategory: (id: number, payload: Partial<Category>) =>
    request<{ category: Category }>(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteCategory: (id: number) =>
    request<{ message: string }>(`/admin/categories/${id}`, {
      method: 'DELETE',
    }),

  adminLooks: () => request<{ looks: Look[] }>('/admin/looks'),
  adminCreateLook: (
    payload: Partial<Look> & { product_ids?: number[] }
  ) =>
    request<{ look: Look }>('/admin/looks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdateLook: (
    id: number,
    payload: Partial<Look> & { product_ids?: number[] }
  ) =>
    request<{ look: Look }>(`/admin/looks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeleteLook: (id: number) =>
    request<{ message: string }>(`/admin/looks/${id}`, {
      method: 'DELETE',
    }),

  adminOrders: (status?: string) =>
    request<{ orders: Order[] }>(
      `/admin/orders${status && status !== 'all' ? `?status=${status}` : ''}`
    ),
  adminUpdateOrderStatus: (id: number, status: Order['status']) =>
    request<{ order: Order }>(`/admin/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  adminCustomers: () => request<{ customers: User[] }>('/admin/customers'),

  adminPosts: () => request<{ posts: BlogPost[] }>('/admin/posts'),
  adminCreatePost: (payload: Partial<BlogPost>) =>
    request<{ post: BlogPost }>('/admin/posts', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  adminUpdatePost: (id: number, payload: Partial<BlogPost>) =>
    request<{ post: BlogPost }>(`/admin/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  adminDeletePost: (id: number) =>
    request<{ message: string }>(`/admin/posts/${id}`, {
      method: 'DELETE',
    }),
};
