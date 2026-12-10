'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import type { BlogPost, Product } from '@/lib/types';
import { JsonLd } from '@/components/JsonLd';

export default function BlogArticlePage() {
  const params = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!params?.slug) return;
    setLoading(true);
    api
      .getPostDetail(params.slug)
      .then((res) => {
        setPost(res.post);
        setRelated(res.related_posts || []);
        setProducts(res.featured_products || []);
      })
      .finally(() => setLoading(false));
  }, [params?.slug]);

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-white">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e4e4e4] border-t-[#151413]" />
      </main>
    );
  }

  if (!post) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-28 text-center">
        <h1 className="text-3xl font-normal text-[#151413]">Article not found.</h1>
        <Link
          href="/blog"
          className="mt-6 inline-block bg-[#151413] px-6 py-3 text-xs font-medium text-white"
        >
          Back to Journal
        </Link>
      </main>
    );
  }

  const schemas: Array<Record<string, unknown>> = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.meta_title || post.title,
      description: post.meta_description || post.excerpt,
      image: post.cover_image,
      author: { '@type': 'Person', name: post.author_name },
      publisher: { '@type': 'Organization', name: 'SenSz' },
      datePublished: post.published_at || post.created_at,
    },
  ];

  if (post.faq_items && post.faq_items.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: post.faq_items.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }

  const paragraphs = post.content.split('\n\n');

  return (
    <main className="min-h-screen bg-white pb-20">
      <JsonLd data={schemas} />

      {/* Breadcrumb */}
      <div className="border-b border-[#e4e4e4]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4 text-[11px] text-[#66625c]">
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-[#151413] hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" />
            All Journal Stories
          </Link>
          <span className="uppercase tracking-[0.16em]">{post.category}</span>
        </div>
      </div>

      {/* Article Header */}
      <article className="mx-auto max-w-[920px] px-6 pt-14">
        <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
          <span className="bg-[#151413] px-2.5 py-1 text-white">{post.category}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {post.reading_time} min read
          </span>
          <span>·</span>
          <span>By {post.author_name}</span>
        </div>

        <h1 className="mt-5 text-[34px] font-normal leading-[1.1] tracking-[-0.02em] text-[#151413] md:text-[48px]">
          {post.title}
        </h1>

        <p className="mt-5 text-[15px] leading-relaxed text-[#66625c]">
          {post.excerpt}
        </p>

        {/* AEO / GEO Quick Answer Summary Box */}
        {post.aeo_summary && (
          <div className="mt-8 border border-[#e4e4e4] border-l-4 border-l-[#151413] bg-[#f7f7f6] p-6">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] text-[#151413] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Direct Answer · Key Takeaway
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-[#151413]">
              {post.aeo_summary}
            </p>
          </div>
        )}

        {/* Cover Image Plinth */}
        {post.cover_image && (
          <div className="my-10 flex max-h-[460px] items-center justify-center border border-[#e4e4e4] bg-[#f7f7f6] p-10">
            <img
              src={post.cover_image}
              alt={post.title}
              className="max-h-[380px] object-contain drop-shadow-xl"
            />
          </div>
        )}

        {/* Article Body */}
        <div className="space-y-6 text-[15px] leading-[1.8] text-[#151413]">
          {paragraphs.map((block, idx) => {
            if (block.startsWith('## ')) {
              return (
                <h2
                  key={idx}
                  className="pt-4 text-[24px] font-normal tracking-[-0.015em] text-[#151413]"
                >
                  {block.replace('## ', '')}
                </h2>
              );
            }
            return (
              <p key={idx} className="text-[#3a3835]">
                {block}
              </p>
            );
          })}
        </div>

        {/* Article AEO FAQ Block */}
        {post.faq_items && post.faq_items.length > 0 && (
          <div className="mt-14 border-t border-[#e4e4e4] pt-10">
            <p className="text-[10px] font-semibold tracking-[0.22em] text-[#66625c] uppercase">
              Frequently Asked Questions
            </p>
            <div className="mt-5 space-y-5">
              {post.faq_items.map((f) => (
                <div key={f.q} className="border border-[#e4e4e4] bg-[#f7f7f6] p-5">
                  <h3 className="text-sm font-medium text-[#151413]">{f.q}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#66625c]">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shop the Story Pieces */}
        {products.length > 0 && (
          <div className="mt-16 border-t border-[#e4e4e4] pt-10">
            <div className="mb-6 flex items-end justify-between">
              <h2 className="text-2xl font-normal text-[#151413]">Shop Featured Pieces.</h2>
              <Link href="/shop" className="text-xs font-medium underline underline-offset-4">
                Full archive
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {products.map((p) => (
                <Link
                  key={p.id}
                  href={`/product/${p.slug}`}
                  className="group border border-[#e4e4e4] p-4 transition-colors hover:border-[#151413]"
                >
                  <div className="flex h-44 items-center justify-center bg-[#f7f7f6] p-4">
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="max-h-full max-w-full object-contain transition-transform group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 text-xs font-medium text-[#151413] group-hover:underline">
                    {p.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[#66625c]">${p.price.toFixed(2)}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Related Stories */}
        {related.length > 0 && (
          <div className="mt-16 border-t border-[#e4e4e4] pt-10">
            <h2 className="mb-6 text-xl font-normal text-[#151413]">More from the Journal.</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={`/blog/${r.slug}`}
                  className="group border-t border-[#c8c8c8] pt-4"
                >
                  <p className="text-[10px] tracking-[0.16em] text-[#66625c] uppercase">
                    {r.category} · {r.reading_time} min
                  </p>
                  <p className="mt-1.5 text-sm font-medium text-[#151413] group-hover:underline">
                    {r.title}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-[#66625c]">
                    Read <ArrowUpRight className="h-3 w-3" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>
    </main>
  );
}
