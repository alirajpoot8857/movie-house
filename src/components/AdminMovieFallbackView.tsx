'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Play, Star } from 'lucide-react';
import { getAdminMovies, pushRecentlyViewed } from '@/lib/storage';
import type { MovieSummary } from '@/types/movie';
import { MovieImage } from './MovieImage';
import { WatchlistButton } from './WatchlistButton';
import { AgeGateModal } from './AgeGateModal';

export const AdminMovieFallbackView: React.FC<{ id: string }> = ({ id }) => {
  const [movie, setMovie] = useState<MovieSummary | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const found = getAdminMovies().find((m) => m.id === id) || null;
    setMovie(found);
    if (found) pushRecentlyViewed(found);
    setChecked(true);
  }, [id]);

  if (!checked) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-[1440px] px-4 py-12 sm:px-8">
        <div className="skeleton-pulse h-80 rounded-2xl bg-[#14141C]" />
      </main>
    );
  }

  if (!movie) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-bold text-white">Movie Not Found</h1>
        <Link href="/" className="mt-4 rounded-lg bg-[#E5A93C] px-5 py-2.5 text-xs font-bold text-[#09090D] uppercase">
          Return Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090D] px-4 py-10 sm:px-8">
      <AgeGateModal isMature={Boolean(movie.mature)} title={movie.title} />
      <div className="mx-auto max-w-[1200px]">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#14141C] px-4 py-1.5 text-xs font-semibold text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>

        <div className="grid gap-8 md:grid-cols-[260px_1fr]">
          <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/15 bg-[#14141C]">
            <MovieImage path={movie.poster_path} alt={movie.title} size="w342" className="h-full w-full" />
          </div>
          <div>
            <span className="rounded bg-[#E5A93C] px-2.5 py-0.5 text-[10px] font-bold text-[#09090D] uppercase">
              Rights-Cleared Studio Title
            </span>
            <h1 className="mt-3 text-4xl font-black text-white sm:text-5xl">{movie.title}</h1>
            <div className="mt-3 flex items-center gap-4 text-xs font-semibold text-zinc-300">
              <span className="inline-flex items-center gap-1 text-[#E5A93C]">
                <Star className="h-4 w-4 fill-[#E5A93C]" /> {movie.vote_average.toFixed(1)}
              </span>
              <span>{movie.release_date?.slice(0, 4) || '—'}</span>
              <span className="uppercase">{movie.original_language}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">{movie.overview}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {movie.watchFree && (
                <Link
                  href={`/watch/${encodeURIComponent(movie.id)}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-3 text-xs font-bold text-[#09090D] uppercase"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>Watch Full Movie</span>
                </Link>
              )}
              <WatchlistButton movie={movie} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
