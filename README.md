# SenSz — Interactive 3D Runway E-Commerce Platform (Next.js + Laravel)

A luxury contemporary streetwear e-commerce platform powered by **Next.js 16 (App Router + Framer Motion + Tailwind CSS v4)** and **Laravel 12 (Sanctum REST API)**, featuring:

- **Try the Look — 3D Turning Ring Runway**: 6 full-body looks on a critically damped spring 3D ring carousel (`01–06` progress bar, custom `Drag / View` cursor, FLIP "View look" popup with staggered product pins, `"In this look"` panel, and 10% 3-piece bundle).
- **The Rail**: Interactive hanging studio rack with hover sway physics and click-to-inspect overlay.
- **Full E-Commerce Flow**: Dedicated Product Detail Pages (`/product/[slug]`), Shopping Bag (`/cart` with `SENSZ10` promo code), Checkout (`/checkout`), and Customer Account (`/account`).
- **Editorial Journal + SEO / GEO / AEO**: Full Laravel-backed `/blog` & `/blog/[slug]`, dynamic `/sitemap.xml`, AI-crawler-friendly `/robots.txt`, `/llms.txt` (GEO), and JSON-LD (`Organization`, `WebSite`, `Product`, `Article`, `FAQPage`).
- **Interactive Concierge & Spotlight Search**: `⌘K` / `Ctrl+K` instant search across products & journal articles, plus floating **Ask SenSz AI** fit & styling concierge.
- **Complete Admin Panel (`/admin`)**: Overview KPIs, Products & Rail Manager (with image upload), Lookbook Manager, Categories, Journal & SEO Publisher, Orders, and Customers.

---

## Local Setup

### 1. Laravel Backend (`/backend`)
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan db:seed --class=PostSeeder
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

### 2. Next.js Frontend (`/frontend`)
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000** (Admin Panel at **http://localhost:3000/admin** — demo login: `admin@sensz.store` / `admin123`).

### Environment Variables (Production / Vercel)
- `NEXT_PUBLIC_API_URL`: Your deployed Laravel API URL (e.g. `https://api.yourdomain.com/api`)
- `NEXT_PUBLIC_SITE_URL`: Your deployed Next.js site URL (e.g. `https://yourdomain.com`)
