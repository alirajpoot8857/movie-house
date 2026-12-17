'use client';

import React, { useEffect, useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import type { MovieSummary } from '@/types/movie';
import { isInWatchlist, toggleWatchlist } from '@/lib/storage';

interface WatchlistButtonProps {
  movie: MovieSummary;
  compact?: boolean;
}

export const WatchlistButton: React.FC<WatchlistButtonProps> = ({ movie, compact = false }) => {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const sync = () => setSaved(isInWatchlist(movie.id));
    sync();
    window.addEventListener('midnight-reel-storage', sync);
    return () => window.removeEventListener('midnight-reel-storage', sync);
  }, [movie.id]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleWatchlist(movie);
    setSaved(res.saved);
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
          saved
            ? 'border-[#E5A93C] bg-[#E5A93C]/20 text-[#E5A93C]'
            : 'border-white/20 bg-black/70 text-white hover:border-[#E5A93C]'
        }`}
      >
        {saved ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors ${
        saved
          ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
          : 'border-white/20 bg-[#14141C] text-white hover:border-[#E5A93C]'
      }`}
    >
      {saved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      <span>{saved ? 'In Watchlist' : 'Watchlist'}</span>
    </button>
  );
};
