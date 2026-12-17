'use client';

import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type SwiperInstance from 'swiper';
import type { MovieSummary } from '@/types/movie';
import { MovieCard } from './MovieCard';

interface MovieRowProps {
  id?: string;
  title: string;
  subtitle?: string;
  movies: MovieSummary[];
  error?: string;
}

export const MovieRow: React.FC<MovieRowProps> = ({ id, title, subtitle, movies, error }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);

  useEffect(() => {
    if (!containerRef.current || movies.length === 0) return;

    let cancelled = false;
    (async () => {
      const [{ default: Swiper }, { FreeMode, A11y }] = await Promise.all([
        import('swiper'),
        import('swiper/modules'),
      ]);
      if (cancelled || !containerRef.current) return;

      swiperRef.current = new Swiper(containerRef.current, {
        modules: [FreeMode, A11y],
        freeMode: { enabled: true, sticky: false },
        spaceBetween: 14,
        slidesPerView: 2.15,
        breakpoints: {
          480: { slidesPerView: 2.6, spaceBetween: 14 },
          640: { slidesPerView: 3.4, spaceBetween: 16 },
          768: { slidesPerView: 4.2, spaceBetween: 16 },
          1024: { slidesPerView: 5.2, spaceBetween: 16 },
          1280: { slidesPerView: 6, spaceBetween: 18 },
        },
      });
    })();

    return () => {
      cancelled = true;
      swiperRef.current?.destroy(true, true);
      swiperRef.current = null;
    };
  }, [movies.length]);

  if (error) {
    return (
      <section id={id} className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8">
        <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">{title}</h2>
        <div className="mt-3 rounded-xl border border-[#E11D48]/40 bg-[#E11D48]/10 px-4 py-3 text-xs text-zinc-200">
          {error}
        </div>
      </section>
    );
  }

  if (!movies || movies.length === 0) return null;

  return (
    <section id={id} className="mx-auto max-w-[1440px] px-4 py-6 sm:px-8">
      <div className="mb-3.5 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label={`Scroll ${title} left`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#14141C] text-zinc-200 transition-colors hover:border-[#E5A93C] hover:text-[#E5A93C]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label={`Scroll ${title} right`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#14141C] text-zinc-200 transition-colors hover:border-[#E5A93C] hover:text-[#E5A93C]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div ref={containerRef} className="swiper w-full overflow-hidden">
        <div className="swiper-wrapper">
          {movies.map((movie) => (
            <div
              key={`${id || title}-${movie.id}`}
              className="swiper-slide !w-[44%] sm:!w-[29%] md:!w-[23%] lg:!w-[18.5%] xl:!w-[15.5%]"
            >
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
