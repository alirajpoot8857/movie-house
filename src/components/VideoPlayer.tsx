'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Captions,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type HlsType from 'hls.js';
import type { MovieSummary, SubtitleTrack } from '@/types/movie';
import { getMovieImage } from '@/lib/image';

const RESUME_KEY = 'midnight_reel_resume_v2';

function getSavedPosition(id: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(RESUME_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, { pos: number; dur: number }>;
    const entry = map[id];
    if (entry && entry.pos > 5 && entry.pos < entry.dur * 0.96) return entry.pos;
  } catch {
    // ignore
  }
  return 0;
}

function savePosition(id: string, pos: number, dur: number) {
  if (typeof window === 'undefined' || dur <= 0) return;
  try {
    const raw = window.localStorage.getItem(RESUME_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, { pos: number; dur: number }>) : {};
    map[id] = { pos: Math.floor(pos), dur: Math.floor(dur) };
    window.localStorage.setItem(RESUME_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

const DEFAULT_SUBTITLES: SubtitleTrack[] = [
  {
    lang: 'en',
    label: 'English (CC)',
    cues: [
      { start: 1, end: 6, text: '[Adaptive HLS Stream Initialized]' },
      { start: 7, end: 14, text: 'MIDNIGHT REEL • HD Adaptive Bitrate Playback' },
    ],
  },
  {
    lang: 'es',
    label: 'Español',
    cues: [
      { start: 1, end: 6, text: '[Transmisión HLS adaptativa iniciada]' },
      { start: 7, end: 14, text: 'MIDNIGHT REEL • Reproducción HD adaptativa' },
    ],
  },
];

type QualityOption = 'Auto' | '480p' | '720p' | '1080p';

export const VideoPlayer: React.FC<{ movie: MovieSummary }> = ({ movie }) => {
  const stream = movie.watchFree;
  const [cinemaMode, setCinemaMode] = useState(false);

  if (!stream) return null;

  // 1. Official YouTube Embed Player (with YouTube's own controls)
  if (stream.sourceType === 'youtube') {
    return (
      <div className="relative">
        <CinemaVeil active={cinemaMode} />
        <CinemaBar cinemaMode={cinemaMode} onToggle={() => setCinemaMode((c) => !c)} />
        <div className="relative z-30 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(stream.url)}?rel=0`}
            title={movie.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="aspect-video w-full border-0"
          />
        </div>
      </div>
    );
  }

  // 2. Official Internet Archive Embed Player (with Archive.org's own controls)
  if (stream.sourceType === 'archive') {
    return (
      <div className="relative">
        <CinemaVeil active={cinemaMode} />
        <CinemaBar cinemaMode={cinemaMode} onToggle={() => setCinemaMode((c) => !c)} />
        <div className="relative z-30 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
          <iframe
            src={`https://archive.org/embed/${encodeURIComponent(stream.url)}`}
            title={movie.title}
            allowFullScreen
            className="aspect-video w-full border-0"
          />
        </div>
      </div>
    );
  }

  // 3. Self-Hosted / Licensed Mux or Cloudflare HLS (.m3u8) / MP4 Adaptive Player
  return (
    <HlsAdaptivePlayer
      movie={movie}
      streamUrl={stream.url}
      subtitles={stream.subtitles || DEFAULT_SUBTITLES}
      cinemaMode={cinemaMode}
      onToggleCinema={() => setCinemaMode((c) => !c)}
    />
  );
};

const CinemaVeil: React.FC<{ active: boolean }> = ({ active }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none fixed inset-0 z-20 bg-black transition-opacity duration-500 ${
      active ? 'opacity-95' : 'opacity-0'
    }`}
  />
);

const CinemaBar: React.FC<{ cinemaMode: boolean; onToggle: () => void }> = ({
  cinemaMode,
  onToggle,
}) => (
  <div className="relative z-30 mb-3 flex justify-end">
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold uppercase ${
        cinemaMode
          ? 'border-[#E5A93C] bg-[#E5A93C] text-[#09090D]'
          : 'border-[#E5A93C]/50 bg-[#14141C] text-[#E5A93C]'
      }`}
    >
      {cinemaMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      <span>{cinemaMode ? 'Lights On' : 'Cinema Mode'}</span>
    </button>
  </div>
);

const HlsAdaptivePlayer: React.FC<{
  movie: MovieSummary;
  streamUrl: string;
  subtitles: SubtitleTrack[];
  cinemaMode: boolean;
  onToggleCinema: () => void;
}> = ({ movie, streamUrl, subtitles, cinemaMode, onToggleCinema }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsType | null>(null);
  const resumeDoneRef = useRef(false);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<QualityOption>('Auto');
  const [activeLevelLabel, setActiveLevelLabel] = useState<string>('Auto');
  const [subtitleLang, setSubtitleLang] = useState<string>('en');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isHls = /\.m3u8(\?|$)/i.test(streamUrl) || streamUrl.includes('stream.mux.com') || streamUrl.includes('cloudflarestream.com');

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let destroyed = false;
    resumeDoneRef.current = false;
    setErrorMsg(null);

    const applyResume = () => {
      if (resumeDoneRef.current || !video) return;
      resumeDoneRef.current = true;
      const saved = getSavedPosition(movie.id);
      if (saved > 5 && saved < (video.duration || saved + 10)) {
        video.currentTime = saved;
        setCurrentTime(saved);
      }
    };

    if (isHls) {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        video.addEventListener('loadedmetadata', applyResume);
      } else {
        import('hls.js').then(({ default: Hls }) => {
          if (destroyed || !videoRef.current) return;
          if (!Hls.isSupported()) {
            setErrorMsg('HLS adaptive streaming is not supported in this browser.');
            return;
          }
          const hls = new Hls({
            capLevelToPlayerSize: true,
            startLevel: -1,
          });
          hlsRef.current = hls;
          hls.loadSource(streamUrl);
          hls.attachMedia(videoRef.current);

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            applyResume();
          });

          hls.on(Hls.Events.LEVEL_SWITCHED, (_evt, data) => {
            const lvl = hls.levels[data.level];
            if (lvl?.height) {
              setActiveLevelLabel(`${lvl.height}p`);
            }
          });

          hls.on(Hls.Events.ERROR, (_evt, data) => {
            if (data.fatal) {
              setErrorMsg('Unable to load adaptive HLS stream.');
            }
          });
        });
      }
    } else {
      video.src = streamUrl;
      video.addEventListener('loadedmetadata', applyResume);
    }

    return () => {
      destroyed = true;
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (video.duration > 0 && video.currentTime > 1) {
        savePosition(movie.id, video.currentTime, video.duration);
      }
    };
  }, [movie.id, streamUrl, isHls]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const v = videoRef.current;
      if (v && v.duration > 0 && v.currentTime > 1) {
        savePosition(movie.id, v.currentTime, v.duration);
      }
    }, 2000);
    return () => window.clearInterval(interval);
  }, [movie.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = muted ? 0 : volume;
    v.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const handleQualityChange = (target: QualityOption) => {
    setQuality(target);
    setSettingsOpen(false);

    const hls = hlsRef.current;
    if (!hls) return;

    if (target === 'Auto') {
      hls.currentLevel = -1;
      setActiveLevelLabel('Auto');
      return;
    }

    const desiredHeight = Number(target.replace('p', ''));
    let bestIdx = -1;
    let minDiff = Infinity;
    hls.levels.forEach((lvl, idx) => {
      const diff = Math.abs((lvl.height || 0) - desiredHeight);
      if (diff < minDiff) {
        minDiff = diff;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) {
      hls.currentLevel = bestIdx;
      setActiveLevelLabel(`${hls.levels[bestIdx]?.height || desiredHeight}p`);
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const seekBy = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta));
    setCurrentTime(v.currentTime);
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const activeCaption = useMemo(() => {
    if (subtitleLang === 'off') return '';
    const track = subtitles.find((t) => t.lang === subtitleLang);
    const cue = track?.cues.find((c) => currentTime >= c.start && currentTime <= c.end);
    return cue?.text || '';
  }, [subtitleLang, subtitles, currentTime]);

  return (
    <div className="relative">
      <CinemaVeil active={cinemaMode} />
      <CinemaBar cinemaMode={cinemaMode} onToggle={onToggleCinema} />

      <div
        ref={containerRef}
        className="relative z-30 overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl"
      >
        <div className="relative aspect-video w-full bg-black">
          <video
            ref={videoRef}
            playsInline
            poster={getMovieImage(movie.backdrop_path || movie.poster_path, 'w1280', 'backdrop')}
            onClick={togglePlay}
            onLoadedMetadata={() => {
              if (videoRef.current) setDuration(videoRef.current.duration || 0);
            }}
            onTimeUpdate={() => {
              if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="h-full w-full cursor-pointer object-contain"
          />

          {errorMsg && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 p-6 text-center">
              <AlertTriangle className="h-10 w-10 text-[#E5A93C]" />
              <p className="mt-3 text-base font-bold text-white">{errorMsg}</p>
            </div>
          )}

          {activeCaption && (
            <div className="pointer-events-none absolute inset-x-0 bottom-20 flex justify-center px-4">
              <span className="rounded-md bg-black/80 px-3.5 py-1.5 text-center text-xs font-medium text-white sm:text-sm">
                {activeCaption}
              </span>
            </div>
          )}

          {/* Controls Bar */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3 pt-8 pb-3 sm:px-5 sm:pb-4">
            <div className="mb-2.5 flex items-center gap-2.5">
              <span className="w-11 font-mono text-[11px] text-[#E5A93C]">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (videoRef.current) videoRef.current.currentTime = next;
                  setCurrentTime(next);
                }}
                aria-label="Seek timeline"
                className="h-1.5 flex-1 cursor-pointer accent-[#E5A93C]"
              />
              <span className="w-11 text-right font-mono text-[11px] text-zinc-400">
                {formatTime(duration)}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E5A93C] text-[#09090D]"
                >
                  {playing ? (
                    <Pause className="h-4 w-4 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => seekBy(-10)}
                  aria-label="Rewind 10s"
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/15 bg-[#14141C] px-2.5 text-xs text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">10s</span>
                </button>
                <button
                  type="button"
                  onClick={() => seekBy(10)}
                  aria-label="Forward 10s"
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/15 bg-[#14141C] px-2.5 text-xs text-white"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">10s</span>
                </button>

                <div className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#14141C] px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    aria-label={muted ? 'Unmute' : 'Mute'}
                    className="text-white"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-[#E5A93C]" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setVolume(Number(e.target.value));
                      setMuted(false);
                    }}
                    aria-label="Volume"
                    className="hidden h-1 w-16 cursor-pointer accent-[#E5A93C] sm:block"
                  />
                </div>
              </div>

              <div className="relative flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSubtitleLang((prev) =>
                      prev === 'off' ? 'en' : prev === 'en' ? 'es' : 'off',
                    )
                  }
                  aria-label="Toggle subtitles"
                  className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold ${
                    subtitleLang !== 'off'
                      ? 'border-[#E5A93C] bg-[#E5A93C]/15 text-[#E5A93C]'
                      : 'border-white/15 bg-[#14141C] text-zinc-400'
                  }`}
                >
                  <Captions className="h-3.5 w-3.5" />
                  <span className="uppercase">{subtitleLang}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSettingsOpen((o) => !o)}
                  aria-label="Video quality selector"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-[#14141C] px-2.5 text-xs font-semibold text-white"
                >
                  <Settings className="h-3.5 w-3.5 text-[#E5A93C]" />
                  <span>{quality === 'Auto' ? `Auto (${activeLevelLabel})` : quality}</span>
                </button>

                {settingsOpen && (
                  <div className="absolute right-0 bottom-11 z-40 w-44 rounded-xl border border-white/15 bg-[#14141C] p-2.5 shadow-2xl">
                    <p className="mb-1.5 text-[10px] font-bold tracking-wider text-[#E5A93C] uppercase">
                      HLS Quality
                    </p>
                    <div className="flex flex-col gap-1">
                      {(['Auto', '480p', '720p', '1080p'] as QualityOption[]).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => handleQualityChange(q)}
                          className={`rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold ${
                            quality === q
                              ? 'bg-[#E5A93C] text-[#09090D]'
                              : 'bg-[#09090D] text-zinc-300 hover:text-white'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#14141C] text-white"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
