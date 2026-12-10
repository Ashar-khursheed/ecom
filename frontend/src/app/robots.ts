import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/shop', '/product/', '/blog', '/llms.txt'],
        disallow: ['/admin', '/checkout', '/account'],
      },
      // Explicitly welcome Generative AI & Answer Engine crawlers (GEO / AEO)
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ClaudeBot',
          'PerplexityBot',
          'Google-Extended',
          'Applebot-Extended',
        ],
        allow: ['/', '/shop', '/product/', '/blog', '/llms.txt'],
        disallow: ['/admin', '/checkout', '/account'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
