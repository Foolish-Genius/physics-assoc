'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Article } from '@/lib/types';
import BlogCard from '@/components/BlogCard';
import BlogHero from '@/components/BlogHero';

// Tags shown before the "more" button is pressed.
const COLLAPSED_TAG_COUNT = 8;

const tagKey = (tag: string) => tag.trim().toLowerCase();

export default function BlogContent() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [allTags, setAllTags] = useState<string[]>([]); // most used first
  const [showAllTags, setShowAllTags] = useState(false);

  useEffect(() => { fetchArticles(); }, []);
  useEffect(() => { filterArticles(); }, [searchQuery, selectedTag, articles]);

  async function fetchArticles() {
    const { data, error } = await supabase.from('articles').select('*').eq('published', true).order('created_at', { ascending: false });
    if (error) { console.error(error); setLoading(false); return; }
    setArticles(data || []);
    setLoading(false);
    // Merge tags that differ only in case ("Physics" / "physics").
    const tags = new Map<string, { label: string; count: number }>();
    (data || []).forEach((article: Article) => {
      article.tags?.forEach((tag) => {
        const entry = tags.get(tagKey(tag));
        if (entry) entry.count += 1;
        else tags.set(tagKey(tag), { label: tag.trim(), count: 1 });
      });
    });
    setAllTags(
      Array.from(tags.values())
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
        .map((t) => t.label)
    );
  }

  function filterArticles() {
    let filtered = articles;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((a) => a.title.toLowerCase().includes(query) || a.excerpt.toLowerCase().includes(query) || a.author.toLowerCase().includes(query));
    }
    if (selectedTag) {
      filtered = filtered.filter((a) => a.tags?.some((tag) => tagKey(tag) === tagKey(selectedTag)));
    }
    setFilteredArticles(filtered);
  }

  const visibleTags = showAllTags
    ? [...allTags].sort((a, b) => a.localeCompare(b))
    : allTags.filter((tag, i) => i < COLLAPSED_TAG_COUNT || tag === selectedTag);

  return (
    <>
      <BlogHero />
      <section className="py-12 md:py-24" style={{ background: 'var(--bg-raised)' }}>
        <div className="max-w-[1400px] mx-auto px-5 md:px-8">
          <div className="flex flex-col gap-6 mb-10 md:mb-16 p-5 md:p-6 border bg-bg-surface" style={{ borderColor: 'var(--border)' }}>
            <div className="relative">
              <input type="search" aria-label="Search articles" placeholder="Search articles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full px-4 py-3 text-base outline-none transition-colors border rounded bg-bg text-text focus:border-accent" style={{ borderColor: 'var(--border)' }} />
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xl uppercase tracking-[0.1em] font-yanone text-text-dim mr-2">Tags:</span>
              <button onClick={() => setSelectedTag(null)} className="text-lg font-yanone uppercase tracking-[0.1em] px-3 py-1 transition-colors border" style={{ background: selectedTag === null ? 'var(--accent)' : 'transparent', color: selectedTag === null ? 'var(--bg)' : 'var(--text-dim)', borderColor: selectedTag === null ? 'var(--accent)' : 'var(--border)' }}>All</button>
              {visibleTags.map((tag) => (
                <button key={tag} onClick={() => setSelectedTag(tag === selectedTag ? null : tag)} className="text-lg font-yanone uppercase tracking-[0.1em] px-3 py-1 transition-colors border" style={{ background: selectedTag === tag ? 'var(--accent)' : 'transparent', color: selectedTag === tag ? 'var(--bg)' : 'var(--text-dim)', borderColor: selectedTag === tag ? 'var(--accent)' : 'var(--border)' }}>{tag}</button>
              ))}
              {allTags.length > COLLAPSED_TAG_COUNT && (
                <button onClick={() => setShowAllTags((v) => !v)} aria-expanded={showAllTags} className="text-lg font-yanone uppercase tracking-[0.1em] px-3 py-1 text-accent hover:underline">
                  {showAllTags ? 'Show less' : `+${allTags.length - visibleTags.length} more`}
                </button>
              )}
            </div>
          </div>
          {loading ? (
            <div className="space-y-6">{[1, 2, 3].map((i) => <div key={i} className="h-48 border bg-bg-surface animate-pulse" style={{ borderColor: 'var(--border)' }} />)}</div>
          ) : filteredArticles.length > 0 ? (
            <div className="space-y-8">{filteredArticles.map((article) => <BlogCard key={article.id} article={article} />)}</div>
          ) : (
            <div className="text-center py-24 border bg-bg-surface" style={{ borderColor: 'var(--border)' }}>
              <h3 className="text-4xl text-text font-display mb-4">No articles found</h3>
              <p className="text-text-dim">Try adjusting your search query.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
