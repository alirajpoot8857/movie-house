'use client';

import React, { useEffect, useState } from 'react';
import { getAdminMovies, getRecentlyViewed } from '@/lib/storage';
import type { MovieSummary } from '@/types/movie';
import { MovieRow } from './MovieRow';

export const HomeClientRows: React.FC = () => {
  const [recent, setRecent] = useState<MovieSummary[]>([]);
  const [adminMovies, setAdminMovies] = useState<MovieSummary[]>([]);

  useEffect(() => {
    const sync = () => {
      setRecent(getRecentlyViewed());
      setAdminMovies(getAdminMovies());
    };
    sync();
    window.addEventListener('midnight-reel-storage', sync);
    return () => window.removeEventListener('midnight-reel-storage', sync);
  }, []);

  return (
    <>
      {adminMovies.length > 0 && (
        <MovieRow
          id="rights-cleared"
          title="Rights-Cleared Studio Additions"
          subtitle="Movies added from your Admin Panel"
          movies={adminMovies}
        />
      )}

      {recent.length > 0 && (
        <MovieRow
          id="recently-viewed"
          title="Recently Viewed"
          subtitle="Saved in your browser history"
          movies={recent}
        />
      )}
    </>
  );
};
