import type { Metadata } from 'next';
import { WATCH_FREE_CATALOG } from '@/lib/watchFreeCatalog';
import { MovieCard } from '@/components/MovieCard';

export const metadata: Metadata = {
  title: 'Watch Free — Verified Public Domain & Creative Commons Movies',
  description:
    'Stream full-length movies legally free from verified Public Domain (Internet Archive) and Creative Commons sources.',
};

export default function WatchFreePage() {
  return (
    <main className="min-h-[82vh] bg-[#09090D] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="border-b border-white/10 pb-6">
          <span className="rounded bg-[#E5A93C] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#09090D] uppercase">
            100% Legal &amp; Verified
          </span>
          <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">
            Watch Free Full Movies
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
            Every title here streams in full from verified Public Domain archives (Internet Archive) or official Creative Commons YouTube channels.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {WATCH_FREE_CATALOG.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </div>
    </main>
  );
}
