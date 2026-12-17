import React from 'react';
import Image from 'next/image';
import { ExternalLink, Tv } from 'lucide-react';
import type { WatchProvidersResult } from '@/types/movie';
import { getMovieImage } from '@/lib/image';

interface WatchProvidersProps {
  watchProviders: WatchProvidersResult;
}

const BUCKET_LABELS: Record<string, string> = {
  flatrate: 'Stream',
  free: 'Free',
  ads: 'Free w/ Ads',
  rent: 'Rent',
  buy: 'Buy',
};

export const WatchProviders: React.FC<WatchProvidersProps> = ({ watchProviders }) => {
  return (
    <section className="rounded-2xl border border-white/10 bg-[#14141C] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[#E5A93C]">
            <Tv className="h-4 w-4" />
            <h2 className="text-lg font-bold text-white">
              Where to Watch ({watchProviders.region})
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-zinc-400">
            Legal streaming, rental, and purchase availability powered by{' '}
            <a
              href="https://www.justwatch.com/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#E5A93C] underline"
            >
              JustWatch
            </a>{' '}
            via TMDB.
          </p>
        </div>

        {watchProviders.link && (
          <a
            href={watchProviders.link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#09090D] px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:border-[#E5A93C] hover:text-[#E5A93C]"
          >
            <span>Open on TMDB / JustWatch</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {watchProviders.providers.length === 0 ? (
        <p className="mt-4 text-xs text-zinc-400">
          No regional streaming provider listings returned for {watchProviders.region} (configure{' '}
          <code className="text-zinc-200">TMDB_API_KEY</code> or check regional availability on JustWatch).
        </p>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {watchProviders.providers.map((p) => (
            <div
              key={`${p.type}-${p.provider_id}`}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090D] p-3"
            >
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#14141C]">
                <Image
                  src={getMovieImage(p.logo_path, 'w342', 'poster')}
                  alt={p.provider_name}
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">{p.provider_name}</p>
                <span className="text-[11px] font-semibold text-[#E5A93C] uppercase">
                  {BUCKET_LABELS[p.type] || p.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
