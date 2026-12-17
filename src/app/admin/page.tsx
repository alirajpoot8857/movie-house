'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Play, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { addAdminMovie, deleteAdminMovie, getAdminMovies } from '@/lib/storage';
import { LANGUAGE_OPTIONS, type MovieSummary } from '@/types/movie';

type AdminSourceMode = 'mux' | 'cloudflare' | 'hls' | 'youtube' | 'archive';

export default function AdminPage() {
  const [movies, setMovies] = useState<MovieSummary[]>([]);
  const [title, setTitle] = useState('');
  const [overview, setOverview] = useState('');
  const [year, setYear] = useState('2025');
  const [language, setLanguage] = useState('en');
  const [rating, setRating] = useState('7.5');
  const [posterPath, setPosterPath] = useState('/posters/charade-1963.jpg');
  const [sourceMode, setSourceMode] = useState<AdminSourceMode>('mux');
  const [streamInput, setStreamInput] = useState('');
  const [cfSubdomain, setCfSubdomain] = useState(
    process.env.NEXT_PUBLIC_CLOUDFLARE_STREAM_HOST || 'customer-demo.cloudflarestream.com',
  );
  const [attribution, setAttribution] = useState('Licensed Studio / Mux HLS Stream');
  const [mature, setMature] = useState(false);
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setMovies(getAdminMovies());
  }, []);

  const resolveStream = (): {
    sourceType: 'hls' | 'youtube' | 'archive';
    provider: 'mux' | 'cloudflare' | 'self-hosted' | 'youtube' | 'archive';
    url: string;
    qualityLabel: string;
  } => {
    const val = streamInput.trim();
    if (sourceMode === 'mux') {
      const url = val.startsWith('http') ? val : `https://stream.mux.com/${val}.m3u8`;
      return { sourceType: 'hls', provider: 'mux', url, qualityLabel: 'Mux HLS ABR' };
    }
    if (sourceMode === 'cloudflare') {
      const host = cfSubdomain.replace(/^https?:\/\//, '').replace(/\/+$/, '');
      const url = val.startsWith('http') ? val : `https://${host}/${val}/manifest/video.m3u8`;
      return { sourceType: 'hls', provider: 'cloudflare', url, qualityLabel: 'Cloudflare Stream HLS' };
    }
    if (sourceMode === 'hls') {
      return { sourceType: 'hls', provider: 'self-hosted', url: val, qualityLabel: 'HLS Adaptive' };
    }
    if (sourceMode === 'youtube') {
      return { sourceType: 'youtube', provider: 'youtube', url: val, qualityLabel: 'Official YouTube Embed' };
    }
    return { sourceType: 'archive', provider: 'archive', url: val, qualityLabel: 'Official Archive Embed' };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rightsConfirmed) {
      setNotice('Please confirm that you hold legal streaming rights for this movie.');
      return;
    }
    if (!title.trim() || !streamInput.trim()) return;

    const cleanId = `admin-${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;

    const resolved = resolveStream();

    const newMovie: MovieSummary = {
      id: cleanId,
      title: title.trim(),
      overview: overview.trim() || 'Authorized studio submission.',
      poster_path: posterPath.trim() || null,
      backdrop_path: posterPath.trim() || null,
      release_date: `${year}-01-01`,
      vote_average: Number(rating) || 7.5,
      original_language: language,
      mature,
      isAdminAdded: true,
      rightsConfirmed: true,
      watchFree: {
        sourceType: resolved.sourceType,
        provider: resolved.provider,
        url: resolved.url,
        attribution: attribution.trim() || 'Authorized Rights Holder',
        runtimeLabel: 'Full Feature',
        qualityLabel: resolved.qualityLabel,
      },
    };

    const next = addAdminMovie(newMovie);
    setMovies(next);
    setTitle('');
    setOverview('');
    setStreamInput('');
    setRightsConfirmed(false);
    setNotice(`Published "${newMovie.title}" (${resolved.qualityLabel}).`);
  };

  return (
    <main className="min-h-[82vh] bg-[#09090D] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="border-b border-white/10 pb-6">
          <div className="flex items-center gap-2 text-[#E5A93C]">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-bold tracking-wider uppercase">
              Authorized Content Only
            </span>
          </div>
          <h1 className="mt-1 text-3xl font-black text-white sm:text-5xl">
            Rights-Cleared Admin Panel
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">
            Stream owned or licensed titles via <strong>Mux</strong> or <strong>Cloudflare Stream</strong> (adaptive HLS), or link official YouTube &amp; Internet Archive embeds.
          </p>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[460px_1fr]">
          <form
            onSubmit={handleSubmit}
            className="space-y-3.5 rounded-2xl border border-white/10 bg-[#14141C] p-6"
          >
            <h2 className="text-xl font-bold text-white">Add Rights-Cleared Movie</h2>

            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Movie Title *"
              className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-sm text-white"
            />

            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="Year"
                className="rounded-lg border border-white/15 bg-[#09090D] px-2.5 py-2 text-xs text-white"
              />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="rounded-lg border border-white/15 bg-[#09090D] px-2.5 py-2 text-xs text-white"
              >
                {LANGUAGE_OPTIONS.filter((l) => l.code !== 'all').map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.code.toUpperCase()}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.1"
                min="1"
                max="10"
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                placeholder="Rating"
                className="rounded-lg border border-white/15 bg-[#09090D] px-2.5 py-2 text-xs text-white"
              />
            </div>

            <select
              value={sourceMode}
              onChange={(e) => setSourceMode(e.target.value as AdminSourceMode)}
              className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-xs text-white"
            >
              <option value="mux">Mux Video (Playback ID or .m3u8)</option>
              <option value="cloudflare">Cloudflare Stream (Video UID or .m3u8)</option>
              <option value="hls">Self-Hosted HLS Manifest (.m3u8)</option>
              <option value="youtube">Official YouTube Video ID (Embed Player)</option>
              <option value="archive">Internet Archive Identifier (Embed Player)</option>
            </select>

            {sourceMode === 'cloudflare' && (
              <input
                type="text"
                value={cfSubdomain}
                onChange={(e) => setCfSubdomain(e.target.value)}
                placeholder="Cloudflare Stream host (customer-xxx.cloudflarestream.com)"
                className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-xs text-white"
              />
            )}

            <input
              type="text"
              required
              value={streamInput}
              onChange={(e) => setStreamInput(e.target.value)}
              placeholder={
                sourceMode === 'mux'
                  ? 'Mux Playback ID or https://stream.mux.com/....m3u8 *'
                  : sourceMode === 'cloudflare'
                    ? 'Cloudflare Video UID or manifest URL *'
                    : sourceMode === 'hls'
                      ? 'HLS URL (https://.../master.m3u8) *'
                      : sourceMode === 'youtube'
                        ? 'YouTube Video ID (e.g. eRsGyueVLvQ) *'
                        : 'Internet Archive identifier (e.g. his_girl_friday) *'
              }
              className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-xs text-white"
            />

            <input
              type="text"
              value={posterPath}
              onChange={(e) => setPosterPath(e.target.value)}
              placeholder="Poster URL or TMDB poster_path (/abc.jpg)"
              className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-xs text-white"
            />

            <input
              type="text"
              value={attribution}
              onChange={(e) => setAttribution(e.target.value)}
              placeholder="Rights / License Attribution"
              className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-xs text-white"
            />

            <textarea
              rows={2}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              placeholder="Synopsis"
              className="w-full rounded-lg border border-white/15 bg-[#09090D] px-3 py-2 text-xs text-white"
            />

            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={mature}
                onChange={(e) => setMature(e.target.checked)}
                className="accent-[#E11D48]"
              />
              <span>Require 18+ Age Gate (no pornographic content permitted)</span>
            </label>

            <label className="flex items-start gap-2 rounded-lg border border-[#E5A93C]/30 bg-[#09090D] p-3 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={rightsConfirmed}
                onChange={(e) => setRightsConfirmed(e.target.checked)}
                className="mt-0.5 accent-[#E5A93C]"
              />
              <span>
                I confirm I hold streaming rights, or this movie is verified Public Domain / Creative Commons / official YouTube embed.
              </span>
            </label>

            {notice && (
              <p className="flex items-center gap-1.5 rounded-lg bg-[#E5A93C]/15 px-3 py-2 text-xs text-[#E5A93C]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{notice}</span>
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E5A93C] py-2.5 text-xs font-bold tracking-wider text-[#09090D] uppercase"
            >
              <Plus className="h-4 w-4" />
              <span>Publish Rights-Cleared Movie</span>
            </button>
          </form>

          <div className="rounded-2xl border border-white/10 bg-[#14141C] p-6">
            <h2 className="text-xl font-bold text-white">
              Your Rights-Cleared Additions ({movies.length})
            </h2>

            {movies.length === 0 ? (
              <p className="mt-4 text-sm text-zinc-400">
                No custom movies added yet. Movies added here appear on the Home page and in Search.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {movies.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#09090D] p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{m.title}</p>
                      <p className="truncate text-xs text-zinc-400">
                        {m.watchFree?.qualityLabel} • {m.watchFree?.url}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/watch/${encodeURIComponent(m.id)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#E5A93C]"
                      >
                        <Play className="h-3 w-3 fill-current" /> Watch
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMovies(deleteAdminMovie(m.id))}
                        aria-label={`Delete ${m.title}`}
                        className="rounded-lg border border-[#E11D48]/35 p-1.5 text-[#E11D48] hover:bg-[#E11D48]/15"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
