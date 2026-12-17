'use client';

import React from 'react';
import Link from 'next/link';
import { Play, Star } from 'lucide-react';
import type { MovieSummary } from '@/types/movie';
import { MovieImage } from './MovieImage';
import { WatchlistButton } from './WatchlistButton';

interface MovieCardProps {
  movie: MovieSummary;
  compact?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, compact = false }) => {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';
  const href = `/movie/${encodeURIComponent(movie.id)}`;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#14141C] transition-transform duration-300 hover:-translate-y-1 hover:border-[#E5A93C]/50">
      <Link href={href} className="relative block aspect-[2/3] w-full overflow-hidden">
        <MovieImage
          path={movie.poster_path}
          alt={`${movie.title} poster`}
          size="w342"
          kind="poster"
          className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090D] via-transparent to-black/30" />

        {/* Badges */}
        <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-1">
          <div className="flex items-center gap-1">
            {movie.watchFree && (
              <span className="rounded bg-[#E5A93C] px-1.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#09090D] uppercase">
                Free
              </span>
            )}
            {movie.mature && (
              <span className="rounded bg-[#E11D48] px-1.5 py-0.5 text-[10px] font-bold text-white">
                18+
              </span>
            )}
          </div>
          {movie.vote_average > 0 && (
            <span className="inline-flex items-center gap-1 rounded bg-black/75 px-1.5 py-0.5 text-[11px] font-bold text-[#E5A93C] backdrop-blur-xs">
              <Star className="h-3 w-3 fill-[#E5A93C]" />
              {movie.vote_average.toFixed(1)}
            </span>
          )}
        </div>

        {/* Hover / Touch Quick Actions */}
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1.5 p-2.5 opacity-100 transition-opacity duration-200 md:opacity-0 md:group-hover:opacity-100">
          <span className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#E5A93C] px-2 py-1.5 text-[11px] font-bold text-[#09090D]">
            <Play className="h-3 w-3 fill-current" />
            <span>{movie.watchFree ? 'Watch Free' : 'Details'}</span>
          </span>
          <WatchlistButton movie={movie} compact />
        </div>
      </Link>

      <div className="p-2.5">
        <Link href={href} className="block">
          <h3 className="truncate text-sm font-bold text-zinc-100 transition-colors group-hover:text-[#E5A93C]">
            {movie.title}
          </h3>
        </Link>
        <p className="mt-0.5 truncate text-[11px] text-zinc-400">
          {year} • {movie.original_language.toUpperCase()}
        </p>
      </div>
    </article>
  );
};
