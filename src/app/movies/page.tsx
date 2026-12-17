'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, Film, RefreshCw } from 'lucide-react';
import { LANGUAGE_OPTIONS, TMDB_GENRES, type MovieSummary } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';

function AllMoviesContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [year, setYear] = useState(searchParams.get('year') || 'all');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'all');
  const [language, setLanguage] = useState(searchParams.get('language') || 'all');

  const [movies, setMovies] = useState<MovieSummary[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tmdbConfigured, setTmdbConfigured] = useState(true);

  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchPage = useCallback(
    async (targetPage: number, replace: boolean) => {
      if (replace) {
        setLoading(true);
        setError(null);
      } else {
        setLoadingMore(true);
      }

      const params = new URLSearchParams();
      params.set('page', String(targetPage));
      if (year !== 'all') params.set('year', year);
      if (genre !== 'all') params.set('genre', genre);
      if (language !== 'all') params.set('language', language);

      try {
        const res = await fetch(`/api/tmdb/discover?${params.toString()}`);
        const data = (await res.json()) as {
          tmdbConfigured: boolean;
          movies: MovieSummary[];
          page: number;
          totalPages: number;
          error?: string;
        };

        setTmdbConfigured(data.tmdbConfigured);

        if (!res.ok || data.error) {
          const msg = data.error || `Failed to load movies (HTTP ${res.status}).`;
          console.error('[AllMoviesPage Error]', msg);
          setError(msg);
          return;
        }

        setTotalPages(data.totalPages);
        setPage(data.page);
        setMovies((prev) => {
          if (replace) return data.movies;
          const seen = new Set(prev.map((m) => m.id));
          return [...prev, ...data.movies.filter((m) => !seen.has(m.id))];
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Network error loading movies.';
        console.error('[AllMoviesPage Fetch Failed]', msg);
        setError(msg);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [year, genre, language],
  );

  // Reset and load page 1 whenever filters change
  useEffect(() => {
    setMovies([]);
    setPage(1);
    void fetchPage(1, true);
  }, [fetchPage]);

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (first?.isIntersecting && !loading && !loadingMore && !error && page < totalPages) {
          void fetchPage(page + 1, false);
        }
      },
      { rootMargin: '320px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, loadingMore, error, page, totalPages, fetchPage]);

  const syncUrl = (next: Partial<Record<'year' | 'genre' | 'language', string>>) => {
    const p = new URLSearchParams();
    const y = next.year ?? year;
    const g = next.genre ?? genre;
    const l = next.language ?? language;
    if (y !== 'all') p.set('year', y);
    if (g !== 'all') p.set('genre', g);
    if (l !== 'all') p.set('language', l);
    router.replace(`/movies${p.toString() ? `?${p.toString()}` : ''}`);
  };

  const years = [
    'all',
    '2026',
    '2025',
    '2024',
    '2023',
    '2022',
    '2021',
    '2020',
    '2019',
    '2015',
    '2010',
    '2000',
    '1968',
    '1963',
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-[#E5A93C]">
            <Film className="h-4 w-4" />
            <span className="text-xs font-bold tracking-wider uppercase">
              TMDB Discover Catalog
            </span>
          </div>
          <h1 className="mt-1 text-3xl font-black text-white sm:text-5xl">All Movies</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {tmdbConfigured
              ? 'Infinite-scroll discovery powered by TMDB /discover/movie (refreshed every 6 hours).'
              : 'Showing verified Watch Free catalog — add TMDB_API_KEY in .env.local for full TMDB infinite discovery.'}
          </p>
        </div>

        <div className="grid w-full gap-2.5 sm:w-auto sm:grid-cols-3">
          <select
            value={genre}
            onChange={(e) => {
              setGenre(e.target.value);
              syncUrl({ genre: e.target.value });
            }}
            aria-label="Filter by genre"
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2 text-xs font-semibold text-white"
          >
            <option value="all">All Genres</option>
            {TMDB_GENRES.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              syncUrl({ year: e.target.value });
            }}
            aria-label="Filter by year"
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2 text-xs font-semibold text-white"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y === 'all' ? 'All Years' : y}
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              syncUrl({ language: e.target.value });
            }}
            aria-label="Filter by language"
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2 text-xs font-semibold text-white"
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Clear Error Banner */}
      {error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E11D48]/50 bg-[#E11D48]/15 px-4 py-3 text-xs text-zinc-100">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#E11D48]" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => void fetchPage(movies.length === 0 ? 1 : page + 1, movies.length === 0)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-3 py-1.5 font-bold text-[#09090D] uppercase"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton-pulse aspect-[2/3] rounded-xl bg-[#14141C]" />
          ))}
        </div>
      ) : movies.length === 0 && !error ? (
        <div className="mt-12 rounded-2xl border border-white/10 bg-[#14141C] py-14 text-center">
          <p className="text-lg font-bold text-white">No Movies Match These Filters</p>
          <p className="mt-1 text-xs text-zinc-400">Try resetting year, genre, or language filters.</p>
          <button
            type="button"
            onClick={() => {
              setYear('all');
              setGenre('all');
              setLanguage('all');
              router.replace('/movies');
            }}
            className="mt-4 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-bold text-[#09090D] uppercase"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} compact />
            ))}
          </div>

          {/* Infinite scroll sentinel & Load More fallback */}
          <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-3">
            {loadingMore && (
              <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton-pulse aspect-[2/3] rounded-xl bg-[#14141C]" />
                ))}
              </div>
            )}

            {!loadingMore && page < totalPages && !error && (
              <button
                type="button"
                onClick={() => void fetchPage(page + 1, false)}
                className="rounded-lg border border-white/20 bg-[#14141C] px-5 py-2.5 text-xs font-semibold text-white hover:border-[#E5A93C] hover:text-[#E5A93C]"
              >
                Load More Movies (Page {page + 1} of {totalPages})
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function AllMoviesPage() {
  return (
    <main className="min-h-[82vh] bg-[#09090D]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
            <div className="skeleton-pulse h-12 w-64 rounded-lg bg-[#14141C]" />
          </div>
        }
      >
        <AllMoviesContent />
      </Suspense>
    </main>
  );
}
