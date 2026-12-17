export type RowCategory =
  | 'now-playing'
  | 'upcoming'
  | 'new-releases'
  | 'trending'
  | 'popular'
  | 'bollywood'
  | 'hollywood'
  | 'south-indian'
  | 'pakistani'
  | 'animation'
  | 'horror'
  | 'watch-free';

export interface WatchProviderItem {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  type: 'flatrate' | 'rent' | 'buy' | 'free' | 'ads';
}

export interface WatchProvidersResult {
  region: string;
  link?: string;
  providers: WatchProviderItem[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface SubtitleTrack {
  lang: string;
  label: string;
  cues: { start: number; end: number; text: string }[];
}

export interface WatchFreeStream {
  sourceType: 'hls' | 'mp4' | 'youtube' | 'archive';
  provider?: 'mux' | 'cloudflare' | 'self-hosted' | 'youtube' | 'archive';
  url: string; // HLS .m3u8 URL, MP4 URL, YouTube Video ID, or Internet Archive identifier
  attribution: string;
  runtimeLabel: string;
  qualityLabel: string;
  subtitles?: SubtitleTrack[];
}

export interface MovieSummary {
  id: string; // numeric TMDB id as string, or slug for watch-free/admin
  tmdbId?: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  original_language: string;
  genre_ids?: number[];
  genres?: { id: number; name: string }[];
  mature?: boolean; // 18+ age gate flag (non-pornographic R / 18+ cinema)
  categories?: RowCategory[];
  watchFree?: WatchFreeStream;
  isAdminAdded?: boolean;
  rightsConfirmed?: boolean;
}

export interface MovieDetails extends MovieSummary {
  tagline: string;
  runtime: number;
  certification: string;
  director: string;
  cast: CastMember[];
  youtubeTrailerKey: string | null;
  similar: MovieSummary[];
  watchProviders: WatchProvidersResult;
}

export const TMDB_GENRES: { id: number; name: string }[] = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Science Fiction' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' },
];

export const LANGUAGE_OPTIONS: { code: string; label: string }[] = [
  { code: 'all', label: 'All Languages' },
  { code: 'en', label: 'English (Hollywood)' },
  { code: 'hi', label: 'Hindi (Bollywood)' },
  { code: 'ur', label: 'Urdu (Pakistani)' },
  { code: 'ta', label: 'Tamil (South Indian)' },
  { code: 'te', label: 'Telugu (South Indian)' },
  { code: 'ml', label: 'Malayalam (South Indian)' },
  { code: 'kn', label: 'Kannada (South Indian)' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
];
