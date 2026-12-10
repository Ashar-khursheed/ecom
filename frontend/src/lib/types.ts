export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  phone?: string | null;
  address?: string | null;
  orders_count?: number;
  orders_sum_total?: number;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  display_order: number;
  is_active: boolean;
  products_count?: number;
}

export interface Product {
  id: number;
  category_id: number;
  category?: Category;
  name: string;
  slug: string;
  sku: string;
  subtitle?: string | null;
  description?: string | null;
  fabric_details?: string | null;
  color_name?: string | null;
  color_hex?: string;
  price: number;
  compare_price?: number | null;
  stock: number;
  sizes: string[];
  image_url: string;
  hanger_image_url?: string | null;
  gallery?: string[] | null;
  is_featured: boolean;
  on_rail: boolean;
  rail_order: number;
  status: 'active' | 'draft' | 'archived';
  created_at?: string;
}

export interface Look {
  id: number;
  title: string;
  slug: string;
  season: string;
  subtitle?: string | null;
  model_image_url: string;
  display_order: number;
  is_active: boolean;
  products: Product[];
}

export interface OrderItem {
  id: number;
  product_id?: number | null;
  product_name: string;
  product_image?: string | null;
  size: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id?: number | null;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  shipping_address: string;
  city: string;
  country: string;
  postal_code?: string | null;
  payment_method: string;
  payment_status: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  subtotal: number;
  shipping_cost: number;
  discount: number;
  total: number;
  notes?: string | null;
  items: OrderItem[];
  created_at: string;
}

export interface CartItem {
  product: Product;
  size: string;
  quantity: number;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  cover_image?: string | null;
  author_name: string;
  reading_time: number;
  meta_title?: string | null;
  meta_description?: string | null;
  aeo_summary?: string | null;
  faq_items?: Array<{ q: string; a: string }> | null;
  is_published: boolean;
  published_at?: string | null;
  created_at?: string;
}

export interface StorefrontPayload {
  looks: Look[];
  rail_products: Product[];
  categories: Category[];
  products: Product[];
  posts?: BlogPost[];
}

export interface DashboardStats {
  kpis: {
    total_revenue: number;
    total_orders: number;
    pending_orders: number;
    total_products: number;
    rail_products: number;
    total_looks: number;
    total_categories: number;
    total_customers: number;
  };
  orders_by_status: Record<string, number>;
  recent_orders: Order[];
  low_stock_products: Product[];
  category_breakdown: Array<{ id: number; name: string; products_count: number }>;
}
