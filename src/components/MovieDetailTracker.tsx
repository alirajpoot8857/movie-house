'use client';

import React, { useEffect } from 'react';
import type { MovieSummary } from '@/types/movie';
import { pushRecentlyViewed } from '@/lib/storage';
import { AgeGateModal } from './AgeGateModal';

interface MovieDetailTrackerProps {
  movie: MovieSummary;
}

export const MovieDetailTracker: React.FC<MovieDetailTrackerProps> = ({ movie }) => {
  useEffect(() => {
    pushRecentlyViewed(movie);
  }, [movie]);

  return <AgeGateModal isMature={Boolean(movie.mature)} title={movie.title} />;
};
