'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bookmark, Film, Menu, Search, Shield, Tv, X } from 'lucide-react';
import { getWatchlist } from '@/lib/storage';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const [watchlistCount, setWatchlistCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  useEffect(() => {
    const sync = () => setWatchlistCount(getWatchlist().length);
    sync();
    window.addEventListener('midnight-reel-storage', sync);
    return () => window.removeEventListener('midnight-reel-storage', sync);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const links = [
    { href: '/', label: 'Home' },
    { href: '/movies', label: 'All Movies' },
    { href: '/watch-free', label: 'Watch Free' },
    { href: '/search', label: 'Search' },
    { href: '/watchlist', label: 'Watchlist' },
    { href: '/admin', label: 'Admin' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E5A93C] text-[#09090D]">
              <Film className="h-4 w-4 stroke-[2.5]" />
            </span>
            <span className="text-lg font-black tracking-wider text-white sm:text-xl">
              MIDNIGHT <span className="text-[#E5A93C]">REEL</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((l) => {
              const active = l.href === '/' ? pathname === '/' : pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-[#E5A93C]' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {l.label}
                  {l.href === '/watchlist' && watchlistCount > 0 && (
                    <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E11D48] px-1 text-[10px] font-bold text-white">
                      {watchlistCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <form onSubmit={handleQuickSearch} className="hidden items-center sm:flex">
            <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#14141C] px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-[#E5A93C]" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search movies…"
                aria-label="Search movies"
                className="w-36 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:w-48 focus:outline-none transition-all"
              />
            </div>
          </form>

          <Link
            href="/search"
            aria-label="Search page"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#14141C] text-zinc-200 sm:hidden"
          >
            <Search className="h-4 w-4 text-[#E5A93C]" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#14141C] text-white md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-white/10 bg-[#09090D] p-4 md:hidden" aria-label="Mobile">
          <div className="grid grid-cols-2 gap-2">
            <Link href="/" className="rounded-lg bg-[#14141C] px-3 py-2.5 text-xs font-semibold text-white">
              Home
            </Link>
            <Link href="/movies" className="rounded-lg bg-[#14141C] px-3 py-2.5 text-xs font-semibold text-white">
              All Movies
            </Link>
            <Link href="/watch-free" className="flex items-center gap-1.5 rounded-lg bg-[#14141C] px-3 py-2.5 text-xs font-semibold text-[#E5A93C]">
              <Tv className="h-3.5 w-3.5" /> Watch Free
            </Link>
            <Link href="/search" className="rounded-lg bg-[#14141C] px-3 py-2.5 text-xs font-semibold text-white">
              Search &amp; Filters
            </Link>
            <Link href="/watchlist" className="flex items-center gap-1.5 rounded-lg bg-[#14141C] px-3 py-2.5 text-xs font-semibold text-white">
              <Bookmark className="h-3.5 w-3.5 text-[#E5A93C]" /> Watchlist ({watchlistCount})
            </Link>
            <Link href="/admin" className="col-span-2 flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#14141C] px-3 py-2.5 text-xs font-semibold text-zinc-200">
              <Shield className="h-3.5 w-3.5 text-[#E5A93C]" /> Rights Admin Panel
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};
