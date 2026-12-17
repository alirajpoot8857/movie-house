import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock, Play, Star, Tv } from 'lucide-react';
import { getMovieDetails } from '@/lib/tmdb';
import { getMovieImage } from '@/lib/image';
import { MovieImage } from '@/components/MovieImage';
import { WatchlistButton } from '@/components/WatchlistButton';
import { WatchProviders } from '@/components/WatchProviders';
import { MovieRow } from '@/components/MovieRow';
import { MovieDetailTracker } from '@/components/MovieDetailTracker';
import { AdminMovieFallbackView } from '@/components/AdminMovieFallbackView';

export const revalidate = 21600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (id.startsWith('admin-')) {
    return { title: 'Studio Title' };
  }
  const movie = await getMovieDetails(id);
  if (!movie) {
    return { title: 'Movie Not Found' };
  }
  return {
    title: `${movie.title} (${movie.release_date?.slice(0, 4) || 'Film'})`,
    description: movie.overview,
    openGraph: {
      title: movie.title,
      description: movie.overview,
      images: [getMovieImage(movie.backdrop_path || movie.poster_path, 'w1280', 'backdrop')],
    },
  };
}

export default async function MoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id.startsWith('admin-')) {
    return <AdminMovieFallbackView id={id} />;
  }
  const movie = await getMovieDetails(id);

  if (!movie) {
    notFound();
  }

  const year = movie.release_date ? movie.release_date.slice(0, 4) : '—';

  return (
    <main className="min-h-screen bg-[#09090D] pb-16">
      <MovieDetailTracker movie={movie} />

      {/* Hero Backdrop */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute inset-0 opacity-40">
          <MovieImage
            path={movie.backdrop_path || movie.poster_path}
            alt={`${movie.title} backdrop`}
            size="w1280"
            kind="backdrop"
            priority
            className="h-full w-full"
          />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090D] via-[#09090D]/75 to-[#09090D]/40"
        />

        <div className="relative z-10 mx-auto max-w-[1440px] px-4 pt-8 pb-12 sm:px-8">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#14141C] px-4 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#E5A93C] hover:text-[#E5A93C]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Browse</span>
          </Link>

          <div className="grid items-end gap-8 lg:grid-cols-[260px_1fr]">
            <div className="mx-auto aspect-[2/3] w-full max-w-[250px] overflow-hidden rounded-2xl border border-white/15 bg-[#14141C] shadow-2xl lg:mx-0">
              <MovieImage
                path={movie.poster_path}
                alt={`${movie.title} poster`}
                size="w342"
                kind="poster"
                priority
                className="h-full w-full"
              />
            </div>

            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold">
                {movie.watchFree && (
                  <span className="rounded bg-[#E5A93C] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#09090D] uppercase">
                    Watch Free Full Movie
                  </span>
                )}
                <span className="rounded border border-white/20 px-2 py-0.5 text-[10px] text-zinc-200">
                  {movie.certification}
                </span>
                {movie.mature && (
                  <span className="rounded bg-[#E11D48] px-2 py-0.5 text-[10px] font-bold text-white">
                    18+ Age Gated
                  </span>
                )}
              </div>

              <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl">
                {movie.title}
              </h1>
              {movie.tagline && (
                <p className="mt-1.5 text-base font-medium text-[#E5A93C]">{movie.tagline}</p>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-zinc-300">
                <span className="inline-flex items-center gap-1 rounded-lg border border-[#E5A93C]/35 bg-[#14141C] px-3 py-1.5 text-white">
                  <Star className="h-4 w-4 fill-[#E5A93C] text-[#E5A93C]" />
                  <span className="text-sm font-bold text-[#E5A93C]">
                    {movie.vote_average.toFixed(1)}
                  </span>
                  <span className="text-zinc-400">/ 10</span>
                </span>
                <span>{year}</span>
                {movie.runtime > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#E5A93C]" />
                    {movie.runtime} min
                  </span>
                )}
                <span className="uppercase">{movie.original_language}</span>
                <span>Dir. {movie.director}</span>
              </div>

              <p className="mt-5 max-w-3xl text-sm leading-relaxed text-zinc-200 sm:text-base">
                {movie.overview}
              </p>

              {movie.genres && movie.genres.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {movie.genres.map((g) => (
                    <Link
                      key={g.id}
                      href={`/search?genre=${g.id}`}
                      className="rounded-full border border-white/15 bg-[#14141C] px-3 py-1 text-xs font-medium text-zinc-200 hover:border-[#E5A93C] hover:text-[#E5A93C]"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {movie.watchFree && (
                  <Link
                    href={`/watch/${encodeURIComponent(movie.id)}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-3 text-xs font-bold tracking-wider text-[#09090D] uppercase hover:brightness-110"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    <span>Watch Full Movie</span>
                  </Link>
                )}

                {movie.youtubeTrailerKey && (
                  <a
                    href="#trailer"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#14141C] px-5 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:border-[#E5A93C]"
                  >
                    <Tv className="h-4 w-4 text-[#E5A93C]" />
                    <span>Watch Trailer</span>
                  </a>
                )}

                <WatchlistButton movie={movie} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-10 px-4 pt-10 sm:px-8">
        {/* Watch Free Banner if available */}
        {movie.watchFree && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5A93C]/35 bg-[#14141C] p-6">
            <div>
              <p className="text-[11px] font-bold tracking-wider text-[#E5A93C] uppercase">
                Verified Free Legal Full Movie
              </p>
              <h2 className="mt-1 text-xl font-bold text-white">
                Stream {movie.title} Free
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                {movie.watchFree.attribution} • {movie.watchFree.qualityLabel}
              </p>
            </div>
            <Link
              href={`/watch/${encodeURIComponent(movie.id)}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-2.5 text-xs font-bold tracking-wider text-[#09090D] uppercase"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Watch Full Movie</span>
            </Link>
          </section>
        )}

        {/* Where to Watch (JustWatch via TMDB) */}
        <WatchProviders watchProviders={movie.watchProviders} />

        {/* Official YouTube Trailer */}
        <section id="trailer" className="rounded-2xl border border-white/10 bg-[#14141C] p-6">
          <h2 className="mb-4 text-lg font-bold text-white">Official Trailer</h2>
          {movie.youtubeTrailerKey ? (
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${movie.youtubeTrailerKey}?rel=0`}
                title={`${movie.title} Official Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              No official YouTube trailer is currently listed for this title.
            </p>
          )}
        </section>

        {/* Cast Grid */}
        {movie.cast.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-bold text-white">Cast</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {movie.cast.map((actor) => (
                <div
                  key={actor.id}
                  className="overflow-hidden rounded-xl border border-white/10 bg-[#14141C]"
                >
                  <div className="aspect-[3/4] w-full">
                    <MovieImage
                      path={actor.profile_path}
                      alt={actor.name}
                      size="w342"
                      kind="poster"
                      className="h-full w-full"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-bold text-white">{actor.name}</p>
                    <p className="truncate text-[11px] text-zinc-400">{actor.character}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Similar Movies */}
      {movie.similar.length > 0 && (
        <div className="mt-10">
          <MovieRow title="Similar Movies" movies={movie.similar} />
        </div>
      )}
    </main>
  );
}
