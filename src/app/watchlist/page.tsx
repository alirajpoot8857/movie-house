'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, History, Trash2 } from 'lucide-react';
import { clearRecentlyViewed, getRecentlyViewed, getWatchlist } from '@/lib/storage';
import type { MovieSummary } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';

export default function WatchlistPage() {
  const [watchlist, setWatchlist] = useState<MovieSummary[]>([]);
  const [recent, setRecent] = useState<MovieSummary[]>([]);

  useEffect(() => {
    const sync = () => {
      setWatchlist(getWatchlist());
      setRecent(getRecentlyViewed());
    };
    sync();
    window.addEventListener('midnight-reel-storage', sync);
    return () => window.removeEventListener('midnight-reel-storage', sync);
  }, []);

  return (
    <main className="min-h-[82vh] bg-[#09090D] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-[1440px] space-y-12">
        {/* Watchlist Section */}
        <section>
          <div className="flex items-center gap-2.5 border-b border-white/10 pb-4">
            <Bookmark className="h-5 w-5 text-[#E5A93C]" />
            <h1 className="text-3xl font-black text-white sm:text-4xl">
              My Watchlist ({watchlist.length})
            </h1>
          </div>

          {watchlist.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-[#14141C] p-10 text-center">
              <p className="text-lg font-bold text-white">Your Watchlist Is Empty</p>
              <p className="mt-1 text-xs text-zinc-400">
                Save any movie from Home, Search, or Watch Free to find it here anytime.
              </p>
              <Link
                href="/"
                className="mt-5 inline-block rounded-lg bg-[#E5A93C] px-5 py-2.5 text-xs font-bold text-[#09090D] uppercase"
              >
                Browse Movies
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {watchlist.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          )}
        </section>

        {/* Recently Viewed Section */}
        <section>
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <History className="h-5 w-5 text-[#E5A93C]" />
              <h2 className="text-2xl font-bold text-white">
                Recently Viewed ({recent.length})
              </h2>
            </div>
            {recent.length > 0 && (
              <button
                type="button"
                onClick={clearRecentlyViewed}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#14141C] px-3 py-1.5 text-xs font-semibold text-zinc-300 hover:text-[#E11D48]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>

          {recent.length === 0 ? (
            <p className="mt-6 text-sm text-zinc-400">No recently viewed movies yet.</p>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {recent.map((m) => (
                <MovieCard key={`recent-${m.id}`} movie={m} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
