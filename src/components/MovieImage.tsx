'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  FALLBACK_BACKDROP_URL,
  FALLBACK_POSTER_URL,
  getMovieImage,
  isFallbackImage,
  type TmdbImageSize,
} from '@/lib/image';

interface MovieImageProps {
  path: string | null | undefined;
  alt: string;
  size?: TmdbImageSize;
  kind?: 'poster' | 'backdrop';
  priority?: boolean;
  className?: string;
  sizes?: string;
}

export const MovieImage: React.FC<MovieImageProps> = ({
  path,
  alt,
  size,
  kind = 'poster',
  priority = false,
  className = '',
  sizes,
}) => {
  const targetSize: TmdbImageSize = size ?? (kind === 'backdrop' ? 'w1280' : 'w342');
  const resolved = getMovieImage(path, targetSize, kind);
  const fallback = kind === 'backdrop' ? FALLBACK_BACKDROP_URL : FALLBACK_POSTER_URL;

  const [src, setSrc] = useState(resolved);
  const [loaded, setLoaded] = useState(isFallbackImage(resolved));

  useEffect(() => {
    setSrc(resolved);
    setLoaded(isFallbackImage(resolved));
  }, [resolved]);

  const responsiveSizes =
    sizes ||
    (kind === 'backdrop'
      ? '100vw'
      : '(max-width: 640px) 170px, (max-width: 1024px) 210px, 240px');

  const isSvg = src.endsWith('.svg');

  return (
    <div className={`relative overflow-hidden bg-[#14141C] ${className}`}>
      {!loaded && (
        <div aria-hidden="true" className="skeleton-pulse absolute inset-0 bg-[#1B1B26]" />
      )}
      <Image
        src={src}
        alt={alt}
        fill
        sizes={responsiveSizes}
        priority={priority}
        unoptimized={isSvg}
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (src !== fallback) {
            setSrc(fallback);
          }
          setLoaded(true);
        }}
        className={`object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
