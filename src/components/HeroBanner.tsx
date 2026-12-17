'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Info, Play, Star } from 'lucide-react';
import type SwiperInstance from 'swiper';
import type { MovieSummary } from '@/types/movie';
import { MovieImage } from './MovieImage';
import { WatchlistButton } from './WatchlistButton';

interface HeroBannerProps {
  movies: MovieSummary[];
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ movies }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const paginationRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const featured = movies.slice(0, 5);

  useEffect(() => {
    if (!containerRef.current || featured.length <= 1) return;

    let cancelled = false;
    (async () => {
      const [{ default: Swiper }, { Autoplay, Pagination, A11y }] = await Promise.all([
        import('swiper'),
        import('swiper/modules'),
      ]);
      if (cancelled || !containerRef.current) return;

      swiperRef.current = new Swiper(containerRef.current, {
        modules: [Autoplay, Pagination, A11y],
        slidesPerView: 1,
        loop: true,
        autoplay: {
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        },
        pagination: {
          el: paginationRef.current,
          clickable: true,
        },
      });
    })();

    return () => {
      cancelled = true;
      swiperRef.current?.destroy(true, true);
      swiperRef.current = null;
    };
  }, [featured.length]);

  if (featured.length === 0) return null;

  return (
    <section className="hero-swiper relative w-full overflow-hidden border-b border-white/10 bg-[#09090D]">
      <div ref={containerRef} className="swiper w-full">
        <div className="swiper-wrapper">
          {featured.map((movie, idx) => {
            const year = movie.release_date ? movie.release_date.slice(0, 4) : 'Feature';
            return (
              <div key={movie.id} className="swiper-slide">
                <div className="relative min-h-[68vh] w-full sm:min-h-[74vh]">
                  <div className="pointer-events-none absolute inset-0">
                    <MovieImage
                      path={movie.backdrop_path || movie.poster_path}
                      alt={`${movie.title} banner`}
                      size="w1280"
                      kind="backdrop"
                      priority={idx === 0}
                      sizes="100vw"
                      className="h-full w-full opacity-70"
                    />
                  </div>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090D] via-[#09090D]/75 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090D] via-transparent to-[#09090D]/40"
                  />

                  <div className="relative z-10 mx-auto flex min-h-[68vh] max-w-[1440px] flex-col justify-end px-4 pt-20 pb-16 sm:min-h-[74vh] sm:px-14">
                    <div className="max-w-2xl">
                      <div className="mb-3 flex flex-wrap items-center gap-2.5 text-xs font-semibold text-zinc-300">
                        <span className="rounded bg-[#E11D48] px-2 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                          Featured {idx + 1}/{featured.length}
                        </span>
                        {movie.watchFree && (
                          <span className="rounded bg-[#E5A93C] px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-[#09090D] uppercase">
                            Watch Free Full Movie
                          </span>
                        )}
                        {movie.mature && (
                          <span className="rounded border border-[#E11D48] px-1.5 py-0.5 text-[10px] font-bold text-[#E11D48]">
                            18+
                          </span>
                        )}
                        {movie.vote_average > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#E5A93C]">
                            <Star className="h-3.5 w-3.5 fill-[#E5A93C]" />
                            {movie.vote_average.toFixed(1)}
                          </span>
                        )}
                        <span>{year}</span>
                        <span className="uppercase">{movie.original_language}</span>
                      </div>

                      <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                        {movie.title}
                      </h1>

                      <p className="mt-3 line-clamp-3 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
                        {movie.overview}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        <Link
                          href={
                            movie.watchFree
                              ? `/watch/${encodeURIComponent(movie.id)}`
                              : `/movie/${encodeURIComponent(movie.id)}#trailer`
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-[#E5A93C] px-5 py-3 text-xs font-bold tracking-wider text-[#09090D] uppercase transition-transform hover:scale-[1.02]"
                        >
                          <Play className="h-4 w-4 fill-current" />
                          <span>{movie.watchFree ? 'Watch Full Movie' : 'Watch Trailer'}</span>
                        </Link>

                        <Link
                          href={`/movie/${encodeURIComponent(movie.id)}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#14141C]/90 px-4 py-3 text-xs font-semibold tracking-wider text-white uppercase hover:border-[#E5A93C]"
                        >
                          <Info className="h-4 w-4" />
                          <span>More Info</span>
                        </Link>

                        <WatchlistButton movie={movie} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div ref={paginationRef} className="swiper-pagination" />
      </div>

      {/* Hero Previous / Next Arrows */}
      {featured.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label="Previous featured movie"
            className="absolute top-1/2 left-3 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xs transition-colors hover:border-[#E5A93C] hover:text-[#E5A93C] sm:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label="Next featured movie"
            className="absolute top-1/2 right-3 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-xs transition-colors hover:border-[#E5A93C] hover:text-[#E5A93C] sm:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </section>
  );
};
