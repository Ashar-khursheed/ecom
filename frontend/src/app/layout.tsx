import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import { Navbar } from '@/components/Navbar';
import { CartDrawer } from '@/components/CartDrawer';
import { ShoppingBagDropOverlay } from '@/components/ShoppingBagDropOverlay';
import { ScrollProgress } from '@/components/ScrollProgress';
import { CommandPalette } from '@/components/CommandPalette';
import { StyleConcierge } from '@/components/StyleConcierge';
import { JsonLd } from '@/components/JsonLd';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'SenSz — Try the Look | 3D Runway & Contemporary Streetwear',
    template: '%s | SenSz',
  },
  description:
    'Explore the SenSz interactive 3D Runway, 500 GSM heavyweight organic fleece, architectural court footwear (EU 40–46), editorial journal, and instant studio checkout.',
  keywords: [
    'SenSz',
    'contemporary streetwear',
    '500 GSM heavyweight hoodie',
    '3D fashion runway',
    'luxury court sneakers',
    'quiet streetwear 2027',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'SenSz',
    title: 'SenSz — Try the Look | 3D Runway & Contemporary Streetwear',
    description:
      'Six looks, styled head to toe. Interactive 3D Runway, The Rail studio rack, heavyweight 500 GSM fleece, and 10% bundle savings.',
    images: [
      {
        url: 'https://reel-ref-try-the-look.vercel.app/assets/original-look-1.webp',
        width: 1080,
        height: 1920,
        alt: 'SenSz Runway — The City Edit',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SenSz — Try the Look | 3D Runway & Contemporary Streetwear',
    description:
      'Explore the SenSz 3D Runway, The Rail hanging studio, and 500 GSM heavyweight collections.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const orgSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'SenSz',
    url: SITE_URL,
    description:
      'Contemporary luxury streetwear house specializing in 460–500 GSM organic cotton fleece, 280 GSM studio tees, and architectural court footwear.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SenSz',
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/shop?search={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white text-[#151413] antialiased selection:bg-[#151413] selection:text-white"
      >
        <JsonLd data={orgSchemas} />
        <StoreProvider>
          <ScrollProgress />
          <Navbar />
          {children}
          <CartDrawer />
          <ShoppingBagDropOverlay />
          <CommandPalette />
          <StyleConcierge />
        </StoreProvider>
      </body>
    </html>
  );
}
