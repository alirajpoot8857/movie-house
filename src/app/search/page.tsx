'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import { LANGUAGE_OPTIONS, TMDB_GENRES, type MovieSummary } from '@/types/movie';
import { getAdminMovies } from '@/lib/storage';
import { MovieCard } from '@/components/MovieCard';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || 'all');
  const [year, setYear] = useState(searchParams.get('year') || 'all');
  const [language, setLanguage] = useState(searchParams.get('language') || 'all');
  const [minRating, setMinRating] = useState(searchParams.get('rating') || '0');

  const [results, setResults] = useState<MovieSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [tmdbConfigured, setTmdbConfigured] = useState(true);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setGenre(searchParams.get('genre') || 'all');
    setYear(searchParams.get('year') || 'all');
    setLanguage(searchParams.get('language') || 'all');
    setMinRating(searchParams.get('rating') || '0');
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (genre !== 'all') params.set('genre', genre);
    if (year !== 'all') params.set('year', year);
    if (language !== 'all') params.set('language', language);
    if (minRating !== '0') params.set('rating', minRating);

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/tmdb/search?${params.toString()}`);
        const data = (await res.json()) as {
          tmdbConfigured: boolean;
          results: MovieSummary[];
        };
        if (cancelled) return;

        const adminMatches = getAdminMovies().filter((m) => {
          if (query.trim() && !m.title.toLowerCase().includes(query.trim().toLowerCase())) {
            return false;
          }
          if (language !== 'all' && m.original_language !== language) return false;
          if (Number(minRating) > 0 && m.vote_average < Number(minRating)) return false;
          return true;
        });

        setTmdbConfigured(data.tmdbConfigured);
        setResults([...adminMatches, ...data.results]);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, genre, year, language, minRating]);

  const syncUrl = (next: Partial<Record<'q' | 'genre' | 'year' | 'language' | 'rating', string>>) => {
    const p = new URLSearchParams();
    const qVal = next.q ?? query;
    const gVal = next.genre ?? genre;
    const yVal = next.year ?? year;
    const lVal = next.language ?? language;
    const rVal = next.rating ?? minRating;
    if (qVal.trim()) p.set('q', qVal.trim());
    if (gVal !== 'all') p.set('genre', gVal);
    if (yVal !== 'all') p.set('year', yVal);
    if (lVal !== 'all') p.set('language', lVal);
    if (rVal !== '0') p.set('rating', rVal);
    router.replace(`/search${p.toString() ? `?${p.toString()}` : ''}`);
  };

  const years = ['all', '2026', '2025', '2024', '2023', '2022', '2020', '2010', '1968', '1963', '1945'];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-black text-white sm:text-5xl">Search &amp; Discover</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Filter safe, verified cinema ({tmdbConfigured ? 'TMDB Live + Watch Free' : 'Watch Free Archive — add TMDB_API_KEY for full TMDB search'}).
        </p>

        {/* Search & Filter Controls */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#14141C] px-3.5 py-2.5 sm:col-span-2 lg:col-span-1">
            <Search className="h-4 w-4 shrink-0 text-[#E5A93C]" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                syncUrl({ q: e.target.value });
              }}
              placeholder="Movie title…"
              aria-label="Search query"
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>

          <select
            value={genre}
            onChange={(e) => {
              setGenre(e.target.value);
              syncUrl({ genre: e.target.value });
            }}
            aria-label="Filter by genre"
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2.5 text-sm text-white"
          >
            <option value="all">All Genres</option>
            {TMDB_GENRES.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.name}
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
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2.5 text-sm text-white"
          >
            {LANGUAGE_OPTIONS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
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
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2.5 text-sm text-white"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y === 'all' ? 'All Years' : `Year: ${y}`}
              </option>
            ))}
          </select>

          <select
            value={minRating}
            onChange={(e) => {
              setMinRating(e.target.value);
              syncUrl({ rating: e.target.value });
            }}
            aria-label="Filter by minimum rating"
            className="rounded-xl border border-white/15 bg-[#14141C] px-3 py-2.5 text-sm text-white"
          >
            <option value="0">Any Rating</option>
            <option value="6">6.0+ Rating</option>
            <option value="7">7.0+ Rating</option>
            <option value="7.5">7.5+ Rating</option>
            <option value="8">8.0+ Rating</option>
          </select>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="skeleton-pulse aspect-[2/3] rounded-xl bg-[#14141C]" />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-white/10 bg-[#14141C] py-14 text-center">
          <SlidersHorizontal className="mx-auto h-9 w-9 text-zinc-500" />
          <h2 className="mt-3 text-xl font-bold text-white">No Matching Movies Found</h2>
          <p className="mx-auto mt-1 max-w-md px-4 text-xs leading-relaxed text-zinc-400">
            {tmdbConfigured
              ? 'Try clearing some filters or searching another movie title.'
              : 'Live global search across all Hollywood, Bollywood, South Indian, and Pakistani movies requires TMDB_API_KEY in .env.local. Without it, search only covers the 23 built-in Watch Free titles.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setGenre('all');
              setYear('all');
              setLanguage('all');
              setMinRating('0');
              router.replace('/search');
            }}
            className="mt-4 rounded-lg bg-[#E5A93C] px-4 py-2 text-xs font-bold text-[#09090D] uppercase"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {results.map((movie) => (
            <MovieCard key={movie.id} movie={movie} compact />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <main className="min-h-[82vh] bg-[#09090D]">
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8">
            <div className="skeleton-pulse h-12 w-64 rounded-lg bg-[#14141C]" />
          </div>
        }
      >
        <SearchContent />
      </Suspense>
    </main>
  );
}
