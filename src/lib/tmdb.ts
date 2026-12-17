import { unstable_cache } from 'next/cache';
import { getWatchFreeByTmdbId, getWatchFreeMovieById, WATCH_FREE_CATALOG } from '@/lib/watchFreeCatalog';
import type {
  CastMember,
  MovieDetails,
  MovieSummary,
  RowCategory,
  WatchProviderItem,
  WatchProvidersResult,
} from '@/types/movie';

const TMDB_API_BASE = 'https://api.themoviedb.org/3';
export const SIX_HOURS_SECONDS = 6 * 60 * 60; // 21600s

function getTmdbCredentials() {
  const apiKey = (process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY || '').trim();
  const bearer = (process.env.TMDB_READ_ACCESS_TOKEN || '').trim();
  return { apiKey, bearer };
}

export function isTmdbConfigured(): boolean {
  const { apiKey, bearer } = getTmdbCredentials();
  return Boolean(apiKey || bearer);
}

interface TmdbRawMovie {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
  original_language?: string;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  adult?: boolean;
}

/**
 * Uncached network fetch used inside unstable_cache so failed or empty responses
 * throw and are NEVER stored in the Next.js Data Cache.
 */
async function rawTmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean> = {},
): Promise<T> {
  const { apiKey, bearer } = getTmdbCredentials();
  if (!apiKey && !bearer) {
    throw new Error('TMDB_API_KEY is not configured.');
  }

  const url = new URL(`${TMDB_API_BASE}${path}`);
  url.searchParams.set('include_adult', 'false');
  for (const [k, v] of Object.entries(params)) {
    if (v !== '' && v !== undefined && v !== null) {
      url.searchParams.set(k, String(v));
    }
  }
  if (!bearer && apiKey) {
    url.searchParams.set('api_key', apiKey);
  }

  const res = await fetch(url.toString(), {
    headers: bearer ? { Authorization: `Bearer ${bearer}` } : undefined,
    cache: 'no-store',
  });

  if (!res.ok) {
    const errMsg = `TMDB HTTP ${res.status} on ${path}`;
    console.error('[TMDB Fetch Error]', errMsg);
    throw new Error(errMsg);
  }

  return (await res.json()) as T;
}

async function cachedTmdbListFetch(
  cacheKey: string,
  path: string,
  params: Record<string, string | number | boolean> = {},
): Promise<{ results: TmdbRawMovie[]; page: number; total_pages: number }> {
  const fn = unstable_cache(
    async () => {
      const data = await rawTmdbFetch<{
        results?: TmdbRawMovie[];
        page?: number;
        total_pages?: number;
      }>(path, params);

      const safe = filterSafeResults(data.results);
      if (safe.length === 0) {
        const emptyErr = `TMDB returned 0 results for ${path}`;
        console.error('[TMDB Empty Response]', emptyErr, params);
        throw new Error(emptyErr);
      }

      return {
        results: safe,
        page: data.page || 1,
        total_pages: data.total_pages || 1,
      };
    },
    ['tmdb-list-v2', cacheKey, path, JSON.stringify(params)],
    { revalidate: SIX_HOURS_SECONDS },
  );

  return fn();
}

function mapRawMovie(raw: TmdbRawMovie, category?: RowCategory): MovieSummary {
  const linkedFree = getWatchFreeByTmdbId(raw.id);
  const genreIds = raw.genre_ids || raw.genres?.map((g) => g.id) || [];
  const mature = Boolean(linkedFree?.mature);

  return {
    id: String(raw.id),
    tmdbId: raw.id,
    title: raw.title || raw.name || 'Untitled',
    overview: raw.overview || 'Synopsis unavailable.',
    poster_path: raw.poster_path ?? null,
    backdrop_path: raw.backdrop_path ?? null,
    release_date: raw.release_date || '',
    vote_average: Number((raw.vote_average || 0).toFixed(1)),
    original_language: raw.original_language || 'en',
    genre_ids: genreIds,
    genres: raw.genres,
    mature,
    categories: category ? [category] : undefined,
    watchFree: linkedFree?.watchFree,
  };
}

function filterSafeResults(results: TmdbRawMovie[] | undefined): TmdbRawMovie[] {
  return (results || []).filter((m) => !m.adult && (m.poster_path || m.backdrop_path));
}

export interface HomePageRow {
  id: RowCategory;
  title: string;
  subtitle: string;
  movies: MovieSummary[];
  error?: string;
}

export interface HomePageData {
  tmdbConfigured: boolean;
  hasErrors: boolean;
  heroMovies: MovieSummary[];
  rows: HomePageRow[];
}

export async function getHomePageData(): Promise<HomePageData> {
  const watchFreeMovies = WATCH_FREE_CATALOG.map((m) => ({ ...m }));

  if (!isTmdbConfigured()) {
    const byCat = (cat: RowCategory) =>
      watchFreeMovies.filter((m) => m.categories?.includes(cat));

    return {
      tmdbConfigured: false,
      hasErrors: false,
      heroMovies: watchFreeMovies.slice(0, 5),
      rows: [
        { id: 'now-playing', title: 'Now Playing', subtitle: 'Streaming free now (add TMDB_API_KEY in .env.local for live theaters)', movies: byCat('trending') },
        { id: 'upcoming', title: 'Upcoming', subtitle: 'Add TMDB_API_KEY in .env.local for live upcoming slate', movies: byCat('popular') },
        { id: 'new-releases', title: 'New Releases', subtitle: 'Sorted by release date (add TMDB_API_KEY for latest theatrical releases)', movies: [...watchFreeMovies].sort((a, b) => b.release_date.localeCompare(a.release_date)).slice(0, 12) },
        { id: 'trending', title: 'Trending', subtitle: 'Most watched right now', movies: byCat('trending') },
        { id: 'popular', title: 'Popular', subtitle: 'Top viewer favorites', movies: byCat('popular') },
        { id: 'watch-free', title: 'Watch Free', subtitle: 'Verified public domain & Creative Commons full movies', movies: watchFreeMovies },
        { id: 'bollywood', title: 'Bollywood', subtitle: 'Requires TMDB_API_KEY in .env.local for live Hindi catalog', movies: [] },
        { id: 'hollywood', title: 'Hollywood', subtitle: 'English-language features & classics', movies: byCat('hollywood') },
        { id: 'south-indian', title: 'South Indian', subtitle: 'Requires TMDB_API_KEY in .env.local for Tamil, Telugu, Malayalam & Kannada', movies: [] },
        { id: 'pakistani', title: 'Pakistani', subtitle: 'Requires TMDB_API_KEY in .env.local for Urdu & Pakistani cinema', movies: [] },
        { id: 'animation', title: 'Animation', subtitle: 'Creative Commons animated shorts & features', movies: byCat('animation') },
        { id: 'horror', title: 'Horror', subtitle: 'Chilling classics & atmospheric dread', movies: byCat('horror') },
      ],
    };
  }

  const todayIso = new Date().toISOString().slice(0, 10);

  const queries: {
    id: RowCategory;
    title: string;
    subtitle: string;
    path: string;
    params?: Record<string, string | number | boolean>;
  }[] = [
    {
      id: 'now-playing',
      title: 'Now Playing',
      subtitle: 'Currently screening in theaters worldwide',
      path: '/movie/now_playing',
    },
    {
      id: 'upcoming',
      title: 'Upcoming',
      subtitle: 'Anticipated upcoming theatrical releases',
      path: '/movie/upcoming',
    },
    {
      id: 'new-releases',
      title: 'New Releases',
      subtitle: 'Newest films sorted by release date',
      path: '/discover/movie',
      params: {
        sort_by: 'primary_release_date.desc',
        'primary_release_date.lte': todayIso,
        'vote_count.gte': 10,
      },
    },
    { id: 'trending', title: 'Trending', subtitle: 'Top trending movies this week', path: '/trending/movie/week' },
    { id: 'popular', title: 'Popular', subtitle: 'Most popular films globally', path: '/movie/popular' },
    {
      id: 'bollywood',
      title: 'Bollywood',
      subtitle: 'Hindi cinema & blockbusters',
      path: '/discover/movie',
      params: { with_original_language: 'hi', sort_by: 'popularity.desc' },
    },
    {
      id: 'hollywood',
      title: 'Hollywood',
      subtitle: 'English studio features',
      path: '/discover/movie',
      params: { with_original_language: 'en', with_origin_country: 'US', sort_by: 'popularity.desc' },
    },
    {
      id: 'south-indian',
      title: 'South Indian',
      subtitle: 'Tamil, Telugu, Malayalam & Kannada cinema',
      path: '/discover/movie',
      params: { with_original_language: 'ta|te|ml|kn', sort_by: 'popularity.desc' },
    },
    {
      id: 'pakistani',
      title: 'Pakistani',
      subtitle: 'Urdu & Pakistani cinema',
      path: '/discover/movie',
      params: { with_original_language: 'ur', sort_by: 'popularity.desc' },
    },
    {
      id: 'animation',
      title: 'Animation',
      subtitle: 'Animated features & worlds',
      path: '/discover/movie',
      params: { with_genres: '16', sort_by: 'popularity.desc' },
    },
    {
      id: 'horror',
      title: 'Horror',
      subtitle: 'Thrills, supernatural & slasher',
      path: '/discover/movie',
      params: { with_genres: '27', sort_by: 'popularity.desc' },
    },
  ];

  const settled = await Promise.allSettled(
    queries.map((q) => cachedTmdbListFetch(q.id, q.path, q.params)),
  );

  let hasErrors = false;
  const rows: HomePageRow[] = queries.map((q, idx) => {
    const res = settled[idx];
    if (res.status === 'fulfilled') {
      return {
        id: q.id,
        title: q.title,
        subtitle: q.subtitle,
        movies: res.value.results.slice(0, 18).map((m) => mapRawMovie(m, q.id)),
      };
    }

    hasErrors = true;
    const message = res.reason instanceof Error ? res.reason.message : 'Unable to load row';
    console.error(`[HomeRow Failed: ${q.title}]`, message);
    return {
      id: q.id,
      title: q.title,
      subtitle: q.subtitle,
      movies: [],
      error: `Failed to load ${q.title}: ${message}`,
    };
  });

  // Insert Watch Free right after New Releases
  rows.splice(3, 0, {
    id: 'watch-free',
    title: 'Watch Free',
    subtitle: 'Full movies from verified public domain & Creative Commons archives',
    movies: watchFreeMovies,
  });

  const firstPopulated = rows.find((r) => r.movies.length > 0);
  const heroMovies = (firstPopulated?.movies.length ? firstPopulated.movies : watchFreeMovies).slice(0, 5);

  return {
    tmdbConfigured: true,
    hasErrors,
    heroMovies,
    rows,
  };
}

interface TmdbDetailResponse extends TmdbRawMovie {
  tagline?: string;
  runtime?: number;
  credits?: {
    cast?: { id: number; name: string; character: string; profile_path: string | null }[];
    crew?: { name: string; job: string }[];
  };
  videos?: {
    results?: { key: string; site: string; type: string; official?: boolean }[];
  };
  similar?: {
    results?: TmdbRawMovie[];
  };
  release_dates?: {
    results?: {
      iso_3166_1: string;
      release_dates: { certification: string }[];
    }[];
  };
  'watch/providers'?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: { provider_id: number; provider_name: string; logo_path: string }[];
        rent?: { provider_id: number; provider_name: string; logo_path: string }[];
        buy?: { provider_id: number; provider_name: string; logo_path: string }[];
        free?: { provider_id: number; provider_name: string; logo_path: string }[];
        ads?: { provider_id: number; provider_name: string; logo_path: string }[];
      }
    >;
  };
}

export async function getMovieDetails(id: string): Promise<MovieDetails | null> {
  const localFree = getWatchFreeMovieById(id);

  if (!isTmdbConfigured() || !/^\d+$/.test(id)) {
    if (!localFree) return null;
    const similar = WATCH_FREE_CATALOG.filter((m) => m.id !== localFree.id).slice(0, 8);
    return { ...localFree, similar };
  }

  try {
    const fetchDetail = unstable_cache(
      async () => {
        const data = await rawTmdbFetch<TmdbDetailResponse>(`/movie/${id}`, {
          append_to_response: 'credits,videos,similar,watch/providers,release_dates',
        });
        if (!data || !data.id || !data.title) {
          throw new Error(`Empty movie details for ID ${id}`);
        }
        return data;
      },
      ['tmdb-movie-detail-v2', id],
      { revalidate: SIX_HOURS_SECONDS },
    );

    const data = await fetchDetail();
    if (data.adult) return null;

    const director =
      data.credits?.crew?.find((c) => c.job === 'Director')?.name || 'Unknown Director';
    const cast: CastMember[] = (data.credits?.cast || []).slice(0, 12).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character,
      profile_path: c.profile_path,
    }));

    const videos = data.videos?.results || [];
    const trailer =
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer' && v.official) ||
      videos.find((v) => v.site === 'YouTube' && v.type === 'Trailer') ||
      videos.find((v) => v.site === 'YouTube');

    const relResults = data.release_dates?.results || [];
    const usRel = relResults.find((r) => r.iso_3166_1 === 'US') || relResults[0];
    const cert =
      usRel?.release_dates.find((d) => d.certification?.trim())?.certification?.trim() || 'NR';
    const isMatureCert = /^(R|NC-17|18|18\+|A|X|TV-MA)$/i.test(cert);

    const preferredRegion = (process.env.NEXT_PUBLIC_WATCH_REGION || 'US').toUpperCase();
    const wpResults = data['watch/providers']?.results || {};
    const regionKey =
      wpResults[preferredRegion]
        ? preferredRegion
        : wpResults.US
          ? 'US'
          : wpResults.IN
            ? 'IN'
            : wpResults.PK
              ? 'PK'
              : Object.keys(wpResults)[0] || preferredRegion;

    const regionData = wpResults[regionKey];
    const providers: WatchProviderItem[] = [];
    const seenProviderIds = new Set<string>();
    (['flatrate', 'free', 'ads', 'rent', 'buy'] as const).forEach((bucket) => {
      for (const p of regionData?.[bucket] || []) {
        const key = `${bucket}-${p.provider_id}`;
        if (seenProviderIds.has(key)) continue;
        seenProviderIds.add(key);
        providers.push({
          provider_id: p.provider_id,
          provider_name: p.provider_name,
          logo_path: p.logo_path,
          type: bucket,
        });
      }
    });

    const watchProviders: WatchProvidersResult = {
      region: regionKey,
      link: regionData?.link,
      providers,
    };

    const similar = filterSafeResults(data.similar?.results)
      .slice(0, 12)
      .map((m) => mapRawMovie(m));

    return {
      id: String(data.id),
      tmdbId: data.id,
      title: data.title || 'Untitled',
      tagline: data.tagline || '',
      overview: data.overview || 'Synopsis unavailable.',
      poster_path: data.poster_path ?? localFree?.poster_path ?? null,
      backdrop_path: data.backdrop_path ?? localFree?.backdrop_path ?? null,
      release_date: data.release_date || '',
      vote_average: Number((data.vote_average || 0).toFixed(1)),
      original_language: data.original_language || 'en',
      genres: data.genres || [],
      genre_ids: (data.genres || []).map((g) => g.id),
      mature: isMatureCert || Boolean(localFree?.mature),
      runtime: data.runtime || localFree?.runtime || 0,
      certification: cert,
      director,
      cast,
      youtubeTrailerKey: trailer?.key || localFree?.youtubeTrailerKey || null,
      similar,
      watchProviders,
      watchFree: localFree?.watchFree,
    };
  } catch (err) {
    console.error(`[getMovieDetails Failed: ${id}]`, err);
    if (!localFree) return null;
    return {
      ...localFree,
      similar: WATCH_FREE_CATALOG.filter((m) => m.id !== localFree.id).slice(0, 8),
    };
  }
}

export interface DiscoverFilters {
  page?: number;
  year?: string;
  genre?: string;
  language?: string;
}

export async function discoverAllMovies(filters: DiscoverFilters): Promise<{
  tmdbConfigured: boolean;
  movies: MovieSummary[];
  page: number;
  totalPages: number;
  error?: string;
}> {
  const page = Math.max(1, Number(filters.page || 1));
  const year = filters.year && filters.year !== 'all' ? filters.year : undefined;
  const genre = filters.genre && filters.genre !== 'all' ? filters.genre : undefined;
  const language = filters.language && filters.language !== 'all' ? filters.language : undefined;

  if (!isTmdbConfigured()) {
    const filtered = WATCH_FREE_CATALOG.filter((m) => {
      if (year && !m.release_date.startsWith(year)) return false;
      if (genre && !m.genre_ids?.includes(Number(genre))) return false;
      if (language && m.original_language !== language) return false;
      return true;
    }).map((m) => ({ ...m }));

    const perPage = 12;
    const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
    const slice = filtered.slice((page - 1) * perPage, page * perPage);

    return {
      tmdbConfigured: false,
      movies: slice,
      page,
      totalPages,
    };
  }

  try {
    const data = await cachedTmdbListFetch(
      `discover-p${page}`,
      '/discover/movie',
      {
        page,
        sort_by: 'popularity.desc',
        primary_release_year: year || '',
        with_genres: genre || '',
        with_original_language: language || '',
      },
    );

    return {
      tmdbConfigured: true,
      movies: data.results.map((m) => mapRawMovie(m)),
      page: data.page,
      totalPages: Math.min(data.total_pages, 500),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to load movies from TMDB.';
    console.error('[discoverAllMovies Error]', message, filters);
    return {
      tmdbConfigured: true,
      movies: [],
      page,
      totalPages: page,
      error: message,
    };
  }
}

export interface SearchFilters {
  query?: string;
  genre?: string;
  year?: string;
  language?: string;
  minRating?: string;
}

export async function searchMovies(filters: SearchFilters): Promise<{
  tmdbConfigured: boolean;
  results: MovieSummary[];
  error?: string;
}> {
  const q = (filters.query || '').trim();
  const genre = filters.genre && filters.genre !== 'all' ? Number(filters.genre) : undefined;
  const year = filters.year && filters.year !== 'all' ? filters.year : undefined;
  const lang = filters.language && filters.language !== 'all' ? filters.language : undefined;
  const minRating = filters.minRating ? Number(filters.minRating) : 0;

  const localMatches = WATCH_FREE_CATALOG.filter((m) => {
    if (q && !m.title.toLowerCase().includes(q.toLowerCase()) && !m.overview.toLowerCase().includes(q.toLowerCase())) {
      return false;
    }
    if (genre && !m.genre_ids?.includes(genre)) return false;
    if (year && !m.release_date.startsWith(year)) return false;
    if (lang && m.original_language !== lang) return false;
    if (minRating > 0 && m.vote_average < minRating) return false;
    return true;
  }).map((m) => ({ ...m }));

  if (!isTmdbConfigured()) {
    return { tmdbConfigured: false, results: localMatches };
  }

  try {
    let rawResults: TmdbRawMovie[] = [];
    if (q) {
      const res = await rawTmdbFetch<{ results?: TmdbRawMovie[] }>('/search/movie', {
        query: q,
        year: year || '',
      });
      rawResults = filterSafeResults(res.results).filter((m) => {
        if (genre && !m.genre_ids?.includes(genre)) return false;
        if (lang && m.original_language !== lang) return false;
        if (minRating > 0 && (m.vote_average || 0) < minRating) return false;
        return true;
      });
    } else {
      const res = await cachedTmdbListFetch('search-discover', '/discover/movie', {
        with_genres: genre ? String(genre) : '',
        primary_release_year: year || '',
        with_original_language: lang || '',
        'vote_average.gte': minRating > 0 ? minRating : '',
        sort_by: 'popularity.desc',
      });
      rawResults = res.results;
    }

    const mapped = rawResults.map((m) => mapRawMovie(m));
    const seen = new Set(mapped.map((m) => m.id));
    const merged = [...mapped, ...localMatches.filter((m) => !seen.has(m.id))];
    return { tmdbConfigured: true, results: merged };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Search request failed';
    console.error('[searchMovies Error]', message, filters);
    return { tmdbConfigured: true, results: localMatches, error: message };
  }
}
