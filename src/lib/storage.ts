'use client';

import type { MovieSummary } from '@/types/movie';

const KEYS = {
  WATCHLIST: 'midnight_reel_watchlist_v2',
  RECENTLY_VIEWED: 'midnight_reel_recent_v2',
  AGE_VERIFIED: 'midnight_reel_age_gate_v2',
  ADMIN_MOVIES: 'midnight_reel_admin_movies_v2',
  RESUME: 'midnight_reel_resume_v2',
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getWatchlist(): MovieSummary[] {
  return readJson<MovieSummary[]>(KEYS.WATCHLIST, []);
}

export function isInWatchlist(id: string): boolean {
  return getWatchlist().some((m) => m.id === id);
}

export function toggleWatchlist(movie: MovieSummary): { saved: boolean; list: MovieSummary[] } {
  const current = getWatchlist();
  const exists = current.some((m) => m.id === movie.id);
  const next = exists ? current.filter((m) => m.id !== movie.id) : [movie, ...current];
  writeJson(KEYS.WATCHLIST, next);
  window.dispatchEvent(new Event('midnight-reel-storage'));
  return { saved: !exists, list: next };
}

export function getRecentlyViewed(): MovieSummary[] {
  return readJson<MovieSummary[]>(KEYS.RECENTLY_VIEWED, []);
}

export function pushRecentlyViewed(movie: MovieSummary) {
  const current = getRecentlyViewed();
  const next = [movie, ...current.filter((m) => m.id !== movie.id)].slice(0, 16);
  writeJson(KEYS.RECENTLY_VIEWED, next);
  window.dispatchEvent(new Event('midnight-reel-storage'));
}

export function clearRecentlyViewed() {
  writeJson(KEYS.RECENTLY_VIEWED, []);
  window.dispatchEvent(new Event('midnight-reel-storage'));
}

export function isAgeVerified(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(KEYS.AGE_VERIFIED) === '1';
  } catch {
    return false;
  }
}

export function markAgeVerified() {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(KEYS.AGE_VERIFIED, '1');
  } catch {
    // ignore
  }
}

export function getAdminMovies(): MovieSummary[] {
  return readJson<MovieSummary[]>(KEYS.ADMIN_MOVIES, []);
}

export function addAdminMovie(movie: MovieSummary): MovieSummary[] {
  const current = getAdminMovies();
  const next = [movie, ...current.filter((m) => m.id !== movie.id)];
  writeJson(KEYS.ADMIN_MOVIES, next);
  window.dispatchEvent(new Event('midnight-reel-storage'));
  return next;
}

export function deleteAdminMovie(id: string): MovieSummary[] {
  const next = getAdminMovies().filter((m) => m.id !== id);
  writeJson(KEYS.ADMIN_MOVIES, next);
  window.dispatchEvent(new Event('midnight-reel-storage'));
  return next;
}
