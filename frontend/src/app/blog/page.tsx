'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { api } from '@/lib/api';
import type { BlogPost } from '@/lib/types';
import { JsonLd } from '@/components/JsonLd';

export default function BlogIndexPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getPosts()
      .then((res) => setPosts(res.posts))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['all', ...Array.from(new Set(posts.map((p) => p.category)))];
  const filtered =
    category === 'all' ? posts : posts.filter((p) => p.category === category);
  const heroPost = filtered[0];
  const restPosts = filtered.slice(1);

  const blogSchema = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'SenSz Editorial Journal',
    description:
      'Craftsmanship essays, 500 GSM textile guides, EU footwear sizing charts, and 2027 quiet streetwear commentary.',
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.meta_description || p.excerpt,
      author: { '@type': 'Person', name: p.author_name },
      datePublished: p.published_at || p.created_at,
    })),
  };

  return (
    <main className="min-h-screen bg-white">
      <JsonLd data={blogSchema} />

      {/* Header */}
      <section className="border-b border-[#e4e4e4] bg-white py-14 md:py-20">
        <div className="mx-auto max-w-[1600px] px-6 md:px-14">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.24em] text-[#66625c] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#151413]" />
            SenSz Editorial · SEO / GEO / AEO Knowledge Hub
          </p>
          <h1 className="mt-3 text-[42px] font-normal leading-none tracking-[-0.02em] text-[#151413] md:text-[60px]">
            The Journal.
          </h1>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-[#66625c]">
            Deep dives into 500 GSM organic cotton engineering, runway proportions,
            EU 40–46 footwear sizing, and the architecture of contemporary
            streetwear.
          </p>

          {/* Category Filter Pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`cursor-pointer rounded-[30px] border px-4 py-2 text-[11px] capitalize transition-colors ${
                  category === cat
                    ? 'border-[#151413] bg-[#151413] text-white'
                    : 'border-[#c8c8c8] bg-white text-[#151413] hover:border-[#151413]'
                }`}
              >
                {cat === 'all' ? `All Stories (${posts.length})` : cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex items-center justify-center py-28">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#e4e4e4] border-t-[#151413]" />
        </div>
      ) : (
        <div className="mx-auto max-w-[1600px] px-6 py-14 md:px-14">
          {/* Featured Lead Story */}
          {heroPost && (
            <motion.article
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-14 grid grid-cols-1 overflow-hidden border border-[#e4e4e4] bg-[#f7f7f6] lg:grid-cols-12"
            >
              <div className="flex min-h-[340px] items-center justify-center bg-white p-10 lg:col-span-6 lg:border-r lg:border-[#e4e4e4]">
                {heroPost.cover_image && (
                  <img
                    src={heroPost.cover_image}
                    alt={heroPost.title}
                    className="max-h-[360px] max-w-full object-contain drop-shadow-xl"
                  />
                )}
              </div>
              <div className="flex flex-col justify-between p-8 md:p-12 lg:col-span-6">
                <div>
                  <div className="flex items-center gap-3 text-[10px] tracking-[0.2em] text-[#66625c] uppercase">
                    <span className="bg-[#151413] px-2.5 py-1 text-white">
                      {heroPost.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {heroPost.reading_time} min read
                    </span>
                  </div>

                  <h2 className="mt-5 text-[28px] font-normal leading-[1.12] tracking-[-0.02em] text-[#151413] md:text-[36px]">
                    <Link href={`/blog/${heroPost.slug}`} className="hover:underline">
                      {heroPost.title}
                    </Link>
                  </h2>

                  <p className="mt-4 text-xs leading-relaxed text-[#66625c]">
                    {heroPost.excerpt}
                  </p>

                  {heroPost.aeo_summary && (
                    <div className="mt-6 border-l-2 border-[#151413] bg-white p-4">
                      <p className="text-[10px] font-semibold tracking-[0.18em] text-[#151413] uppercase">
                        Key Takeaway (AEO)
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#66625c]">
                        {heroPost.aeo_summary}
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#e4e4e4] pt-5">
                  <span className="text-[11px] text-[#66625c]">
                    By {heroPost.author_name}
                  </span>
                  <Link
                    href={`/blog/${heroPost.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#151413] underline-offset-4 hover:underline"
                  >
                    Read article
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.article>
          )}

          {/* Remaining Editorial Grid */}
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {restPosts.map((post, idx) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="group flex flex-col justify-between border-t border-[#c8c8c8] pt-5"
              >
                <div>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="flex aspect-[4/3] items-center justify-center bg-[#f7f7f6] p-6"
                  >
                    {post.cover_image && (
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    )}
                  </Link>
                  <div className="mt-4 flex items-center gap-3 text-[10px] tracking-[0.16em] text-[#66625c] uppercase">
                    <span>{post.category}</span>
                    <span>·</span>
                    <span>{post.reading_time} min read</span>
                  </div>
                  <h3 className="mt-2 text-xl font-normal leading-snug tracking-[-0.01em] text-[#151413]">
                    <Link href={`/blog/${post.slug}`} className="group-hover:underline">
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-[#66625c]">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#e4e4e4] pt-4 text-xs">
                  <span className="text-[11px] text-[#66625c]">{post.author_name}</span>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-medium text-[#151413] hover:underline"
                  >
                    Read
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
