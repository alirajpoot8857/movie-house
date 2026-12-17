import Link from 'next/link';
import { unstable_noStore as noStore } from 'next/cache';
import { AlertTriangle, KeyRound } from 'lucide-react';
import { getHomePageData } from '@/lib/tmdb';
import { HeroBanner } from '@/components/HeroBanner';
import { MovieRow } from '@/components/MovieRow';
import { HomeClientRows } from '@/components/HomeClientRows';

export const revalidate = 21600; // Refresh automatically every 6 hours

export default async function HomePage() {
  const data = await getHomePageData();

  // Never cache a page response if any TMDB call failed or returned empty
  if (data.hasErrors) {
    noStore();
  }

  return (
    <main className="min-h-screen bg-[#09090D] pb-14">
      {!data.tmdbConfigured && (
        <div className="border-b border-[#E5A93C]/25 bg-[#14141C] px-4 py-2.5 text-center text-xs text-zinc-300 sm:px-8">
          <span className="inline-flex flex-wrap items-center justify-center gap-2">
            <KeyRound className="h-3.5 w-3.5 text-[#E5A93C]" />
            <span>
              Add <code className="rounded bg-[#09090D] px-1.5 py-0.5 text-[#E5A93C]">TMDB_API_KEY</code> to{' '}
              <code className="rounded bg-[#09090D] px-1.5 py-0.5 text-zinc-200">.env.local</code> to load live Now Playing, Upcoming, New Releases, Bollywood, Hollywood, South Indian, Pakistani, and JustWatch provider rows. Showing verified{' '}
              <Link href="/watch-free" className="font-semibold text-[#E5A93C] underline">
                Watch Free
              </Link>{' '}
              full movies now.
            </span>
          </span>
        </div>
      )}

      {data.hasErrors && (
        <div className="mx-auto mt-4 max-w-[1440px] px-4 sm:px-8">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#E11D48]/50 bg-[#E11D48]/15 px-4 py-3 text-xs text-zinc-100">
            <AlertTriangle className="h-4 w-4 shrink-0 text-[#E11D48]" />
            <span>
              One or more TMDB sections failed to refresh and were not cached. Check server logs or verify your TMDB API key.
            </span>
          </div>
        </div>
      )}

      <HeroBanner movies={data.heroMovies} />

      <div className="mt-2">
        <HomeClientRows />

        {data.rows.map((row) => (
          <MovieRow
            key={row.id}
            id={row.id}
            title={row.title}
            subtitle={row.subtitle}
            movies={row.movies}
            error={row.error}
          />
        ))}
      </div>
    </main>
  );
}
