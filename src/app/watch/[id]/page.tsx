'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getWatchFreeMovieById } from '@/lib/watchFreeCatalog';
import { getAdminMovies, pushRecentlyViewed } from '@/lib/storage';
import type { MovieSummary } from '@/types/movie';
import { AgeGateModal } from '@/components/AgeGateModal';
import { VideoPlayer } from '@/components/VideoPlayer';

export default function WatchPlayerPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id || '');

  const [movie, setMovie] = useState<MovieSummary | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const freeHit = getWatchFreeMovieById(id);
    if (freeHit) {
      setMovie(freeHit);
      pushRecentlyViewed(freeHit);
      setChecked(true);
      return;
    }
    const adminHit = getAdminMovies().find((m) => m.id === id);
    if (adminHit) {
      setMovie(adminHit);
      pushRecentlyViewed(adminHit);
    }
    setChecked(true);
  }, [id]);

  if (!checked) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#09090D]">
        <div className="skeleton-pulse h-12 w-48 rounded-lg bg-[#14141C]" />
      </main>
    );
  }

  if (!movie || !movie.watchFree) {
    return (
      <main className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
        <h1 className="text-3xl font-bold text-white">No Free Authorized Stream Found</h1>
        <p className="mt-2 max-w-md text-sm text-zinc-400">
          This title is not in the Watch Free archive or self-hosted HLS catalog. Check the movie page for legal Watch Providers via JustWatch.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href={`/movie/${encodeURIComponent(id)}`}
            className="rounded-lg bg-[#E5A93C] px-5 py-2.5 text-xs font-bold text-[#09090D] uppercase"
          >
            Where to Watch
          </Link>
          <Link
            href="/watch-free"
            className="rounded-lg border border-white/20 px-5 py-2.5 text-xs font-semibold text-white uppercase"
          >
            Browse Watch Free
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-[calc(100vh-4rem)] bg-[#09090D] px-4 py-6 sm:px-8">
      <AgeGateModal isMature={Boolean(movie.mature)} title={movie.title} />

      <div className="mx-auto max-w-6xl">
        <div className="mb-2 flex items-center justify-between">
          <Link
            href={`/movie/${encodeURIComponent(movie.id)}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#14141C] px-4 py-1.5 text-xs font-semibold text-white hover:border-[#E5A93C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Movie</span>
          </Link>
        </div>

        <VideoPlayer movie={movie} />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#14141C] p-4">
          <div>
            <h1 className="text-xl font-bold text-white">{movie.title}</h1>
            <p className="mt-0.5 text-xs text-zinc-400">{movie.watchFree.attribution}</p>
          </div>
          <span className="rounded bg-[#E5A93C]/15 px-3 py-1 text-xs font-semibold text-[#E5A93C]">
            {movie.watchFree.runtimeLabel} • {movie.watchFree.qualityLabel}
          </span>
        </div>
      </div>
    </main>
  );
}
