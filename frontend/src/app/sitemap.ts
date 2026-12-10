import type { MetadataRoute } from 'next';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/shop`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/blog`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/llms.txt`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.7 },
  ];

  try {
    const [prodRes, postRes] = await Promise.all([
      fetch(`${API_BASE}/products`, { cache: 'no-store' }).then((r) => r.json()),
      fetch(`${API_BASE}/posts`, { cache: 'no-store' }).then((r) => r.json()),
    ]);

    const productEntries: MetadataRoute.Sitemap = (prodRes.products || []).map(
      (p: { slug: string; updated_at?: string }) => ({
        url: `${SITE_URL}/product/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.85,
      })
    );

    const postEntries: MetadataRoute.Sitemap = (postRes.posts || []).map(
      (post: { slug: string; updated_at?: string }) => ({
        url: `${SITE_URL}/blog/${post.slug}`,
        lastModified: post.updated_at ? new Date(post.updated_at) : new Date(),
        changeFrequency: 'monthly',
        priority: 0.8,
      })
    );

    return [...staticRoutes, ...productEntries, ...postEntries];
  } catch {
    return staticRoutes;
  }
}
