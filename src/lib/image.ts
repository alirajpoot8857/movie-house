export type TmdbImageSize = 'w342' | 'w500' | 'w1280' | 'original';

export const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';
export const FALLBACK_POSTER_URL = '/posters/fallback-poster.svg';
export const FALLBACK_BACKDROP_URL = '/posters/fallback-backdrop.svg';

const INVALID_VALUES = new Set(['null', 'undefined', 'none', 'n/a', 'false', '#']);

/**
 * Generates valid TMDB or local image URLs:
 * - Posters: https://image.tmdb.org/t/p/w342/{poster_path}
 * - Banners/Backdrops: https://image.tmdb.org/t/p/w1280/{backdrop_path}
 * Safely handles null, undefined, and invalid paths.
 */
export function getMovieImage(
  path: string | null | undefined,
  size?: TmdbImageSize,
  kind: 'poster' | 'backdrop' = 'poster',
): string {
  const resolvedSize: TmdbImageSize = size ?? (kind === 'backdrop' ? 'w1280' : 'w342');
  const fallback = kind === 'backdrop' ? FALLBACK_BACKDROP_URL : FALLBACK_POSTER_URL;

  if (typeof path !== 'string') return fallback;
  const trimmed = path.trim();
  if (!trimmed || INVALID_VALUES.has(trimmed.toLowerCase())) {
    return fallback;
  }

  if (
    trimmed.startsWith('/posters/') ||
    trimmed.startsWith('/backdrops/') ||
    trimmed.startsWith('data:image/')
  ) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.hostname === 'image.tmdb.org') {
        const match = parsed.pathname.match(/^\/t\/p\/[^/]+(\/.+)$/);
        if (match?.[1]) {
          return `${TMDB_IMAGE_BASE}/${resolvedSize}${match[1]}`;
        }
      }
      return parsed.toString();
    } catch {
      return fallback;
    }
  }

  if (trimmed.startsWith('//')) {
    return `https:${trimmed}`;
  }

  const normalized = trimmed.replace(/^\/+/, '');
  if (!normalized || normalized.includes(' ')) {
    return fallback;
  }

  return `${TMDB_IMAGE_BASE}/${resolvedSize}/${normalized}`;
}

export function isFallbackImage(url: string): boolean {
  return url === FALLBACK_POSTER_URL || url === FALLBACK_BACKDROP_URL;
}
