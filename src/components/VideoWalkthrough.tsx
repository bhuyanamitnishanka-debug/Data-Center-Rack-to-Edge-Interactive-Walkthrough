import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { Film, Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';
import {
  type ModuleId,
  VIDEO_FEEDS,
  type VideoTabId,
} from '../data/circuitData';
import { asset } from '../utils/asset';

interface VideoWalkthroughProps {
  activeTab: VideoTabId;
  seekRequest: { tab: VideoTabId; time: number; seq: number } | null;
  onTabChange: (tab: VideoTabId) => void;
  onSelectModule: (id: ModuleId) => void;
}

function formatSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function VideoWalkthrough({
  activeTab,
  seekRequest,
  onTabChange,
  onSelectModule,
}: VideoWalkthroughProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [customVideos, setCustomVideos] = useState<Partial<Record<VideoTabId, { url: string; name: string }>>>({});
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  const feed = VIDEO_FEEDS.find((f) => f.id === activeTab) ?? VIDEO_FEEDS[0];
  const custom = customVideos[activeTab];
  const videoSrc = custom ? custom.url : asset(feed.src);

  useEffect(() => {
    setHasError(false);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
    setActiveChapterIdx(0);
  }, [activeTab, videoSrc]);

  useEffect(() => {
    if (!seekRequest || seekRequest.tab !== activeTab) return;
    const vid = videoRef.current;
    if (!vid) return;
    const applySeek = () => {
      try {
        vid.currentTime = seekRequest.time;
        setCurrentTime(seekRequest.time);
        const playPromise = vid.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      } catch {
        // Ignore seek errors on unloaded media
      }
    };
    if (vid.readyState >= 1) {
      applySeek();
    } else {
      vid.addEventListener('loadedmetadata', applySeek, { once: true });
    }
  }, [seekRequest, activeTab]);

  useEffect(() => {
    return () => {
      Object.values(customVideos).forEach((entry) => {
        if (entry?.url) URL.revokeObjectURL(entry.url);
      });
    };
  }, [customVideos]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid || hasError) return;
    if (vid.paused) {
      const p = vid.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      } else {
        setIsPlaying(true);
      }
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    const next = !isMuted;
    setIsMuted(next);
    if (vid) vid.muted = next;
  };

  const handleChapterClick = (idx: number, seconds: number, moduleId: ModuleId) => {
    setActiveChapterIdx(idx);
    onSelectModule(moduleId);
    const vid = videoRef.current;
    if (!vid || hasError) return;
    try {
      vid.currentTime = Math.min(seconds, duration || seconds);
      setCurrentTime(seconds);
      const p = vid.play();
      if (p && typeof p.then === 'function') {
        p.then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    } catch {
      // Ignore if metadata not loaded
    }
  };

  const handleLocalUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomVideos((prev) => {
      const existing = prev[activeTab];
      if (existing?.url) URL.revokeObjectURL(existing.url);
      return { ...prev, [activeTab]: { url, name: file.name } };
    });
    setHasError(false);
    e.target.value = '';
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <article className="rounded-xl bg-[#0E2E26] border border-[#1E4A3D] flex flex-col overflow-hidden">
      {/* Tabs Header */}
      <div className="p-3.5 border-b border-[#1E4A3D] flex items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Video walkthrough feeds"
          className="grid grid-cols-2 p-1 rounded-lg bg-[#0A251E] border border-[#1E4A3D] gap-1 w-full"
        >
          {VIDEO_FEEDS.map((tab) => {
            const selected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => onTabChange(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 truncate ${
                  selected
                    ? 'bg-[#17443A] text-[#E8C477]'
                    : 'text-[#A3BFB4] hover:text-[#ECF3EE]'
                }`}
              >
                {tab.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Viewport */}
      <div className="relative aspect-video bg-[#0A251E] overflow-hidden group">
        {!hasError ? (
          <video
            key={videoSrc}
            ref={videoRef}
            src={videoSrc}
            muted={isMuted}
            playsInline
            loop
            preload="metadata"
            onClick={togglePlay}
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setDuration(v.duration || 0);
              setHasError(false);
            }}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover cursor-pointer"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3 bg-gradient-to-b from-[#0E2E26] to-[#0A251E]">
            <Film className="w-8 h-8 text-[#A3BFB4]" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-[#ECF3EE]">Video Preview Unavailable</p>
              <p className="text-xs text-[#A3BFB4] max-w-xs">
                Place <span className="font-mono text-[#E8C477]">rack_to_tower.mp4</span> locally or load any MP4 clip below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Load Video (.mp4)</span>
            </button>
          </div>
        )}

        {/* Measured Gradient Scrim Overlay Control Bar */}
        {!hasError && (
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/55 to-transparent pt-8 pb-3 px-3.5 flex flex-col gap-2">
            {/* Seek Bar */}
            <div
              role="slider"
              aria-label="Video playback progress"
              aria-valuemin={0}
              aria-valuemax={Math.round(duration || 8)}
              aria-valuenow={Math.round(currentTime)}
              tabIndex={0}
              onClick={(e) => {
                const vid = videoRef.current;
                if (!vid || duration <= 0) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                vid.currentTime = ratio * duration;
                setCurrentTime(ratio * duration);
              }}
              className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden cursor-pointer"
            >
              <div
                className="h-full bg-[#E8C477] origin-left transition-transform duration-100"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause video walkthrough' : 'Play video walkthrough'}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#E8C477] text-[#221704] hover:bg-white transition-colors shrink-0"
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-white/10 text-white hover:bg-white/20 transition-colors shrink-0"
                >
                  {isMuted ? (
                    <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-white truncate">
                    {custom ? custom.name : feed.title}
                  </p>
                  <p className="font-mono text-[11px] text-white/75 tabular-nums">
                    {formatSeconds(currentTime)} / {formatSeconds(duration || 8)}
                  </p>
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#E8C477] shrink-0 hidden sm:inline">
                {custom ? 'LOCAL MP4' : feed.specLabel}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Chapters & Local MP4 Upload Bar */}
      <div className="p-3.5 border-t border-[#1E4A3D] bg-[#0A251E] flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Video chapters">
            {feed.chapters.map((chapter, idx) => (
              <button
                key={chapter.label}
                type="button"
                onClick={() => handleChapterClick(idx, chapter.time, chapter.moduleId)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  activeChapterIdx === idx
                    ? 'bg-[#17443A] border-[#E8C477] text-[#E8C477]'
                    : 'bg-[#071A16] border-[#1E4A3D] text-[#A3BFB4] hover:text-[#ECF3EE] hover:border-[#3B6F5F]'
                }`}
              >
                <span className="font-mono mr-1 opacity-80">{chapter.timeLabel}</span>
                <span>{chapter.label}</span>
              </button>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={handleLocalUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#2563EB]/15 border border-[#3B82F6]/40 text-[#E8C477] hover:bg-[#2563EB]/25 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Load .mp4</span>
          </button>
        </div>
      </div>
    </article>
  );
}
