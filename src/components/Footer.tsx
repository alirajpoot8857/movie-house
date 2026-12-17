import React from 'react';
import Link from 'next/link';
import { Film } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#09090D] py-10">
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#E5A93C] text-[#09090D]">
              <Film className="h-3.5 w-3.5" />
            </span>
            <span className="text-base font-black tracking-wider text-white">
              MIDNIGHT <span className="text-[#E5A93C]">REEL</span>
            </span>
          </div>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-zinc-400">
            This product uses the TMDB API but is not endorsed or certified by TMDB. Streaming availability data is provided by JustWatch via TMDB. Free full movies stream strictly from verified Public Domain / Creative Commons archives (Internet Archive) and official YouTube embeds.
          </p>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold text-zinc-400">
          <Link href="/" className="hover:text-[#E5A93C]">Home</Link>
          <Link href="/movies" className="hover:text-[#E5A93C]">All Movies</Link>
          <Link href="/watch-free" className="hover:text-[#E5A93C]">Watch Free</Link>
          <Link href="/search" className="hover:text-[#E5A93C]">Search</Link>
          <Link href="/watchlist" className="hover:text-[#E5A93C]">Watchlist</Link>
          <Link href="/admin" className="hover:text-[#E5A93C]">Admin</Link>
        </div>
      </div>
    </footer>
  );
};
