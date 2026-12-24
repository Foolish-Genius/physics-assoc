'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { Article } from '@/lib/types';
import MarkdownRenderer from '@/components/MarkdownRenderer';

export default function ArticleContent() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => { fetchArticle(); }, [slug]);

  async function fetchArticle() {
    const { data, error } = await supabase.from('articles').select('*').eq('slug', slug).eq('published', true).single();
    if (error || !data) { setNotFound(true); setLoading(false); return; }
    setArticle(data as Article);
    setNotFound(false);
    setLoading(false);
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-sm font-semibold tracking-widest uppercase text-text-muted">Loading...</div></div>;
  if (notFound || !article) return <div className="min-h-screen flex flex-col items-center justify-center"><h1 className="text-5xl text-text mb-4 font-display">Article Not Found</h1><button onClick={() => router.push('/blog')} className="btn-accent">Return</button></div>;

  const formattedDate = new Date(article.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <article className="min-h-screen pt-16 pb-24 bg-transparent">
      <header className="max-w-[1000px] mx-auto px-5 md:px-8 mb-16 relative z-10 text-center">
        <button onClick={() => router.push('/blog')} className="text-xl font-yanone uppercase tracking-[0.1em] text-text-muted hover:text-accent transition-colors mb-12 inline-flex items-center gap-2"><span>←</span> Back to Articles</button>
        {article.tags && article.tags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {article.tags.map((tag) => <span key={tag} className="text-lg font-yanone uppercase tracking-[0.1em] px-2 py-0 bg-border/20 text-text-muted border border-border">{tag}</span>)}
          </div>
        )}
        <h1 className="text-4xl md:text-6xl text-text mb-8 font-display leading-[1.1] break-words">{article.title}</h1>
        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xl uppercase tracking-[0.1em] font-yanone text-text-dim">
          <p className="text-accent">{article.author}</p><div className="w-4 h-px bg-border" /><p className="whitespace-nowrap">{formattedDate}</p>
        </div>
      </header>
      {article.cover_image && (
        <div className="max-w-[1000px] mx-auto px-5 md:px-8 mb-10 md:mb-16 relative z-10">
          <div className="relative aspect-video md:aspect-[21/9] overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
            <Image src={article.cover_image} alt={article.title} fill unoptimized priority className="object-cover" />
          </div>
        </div>
      )}
      <div className="max-w-[1000px] mx-auto px-5 md:px-8 relative z-10">
        {/* Edge-to-edge on phones so the text gets the full width */}
        <div className="-mx-5 px-5 py-8 border-y md:mx-0 md:p-12 md:border bg-bg-surface" style={{ borderColor: 'var(--border)' }}>
          <MarkdownRenderer content={article.content} />
        </div>
      </div>
    </article>
  );
}
