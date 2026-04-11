"use client";
import { useRef, useEffect, useCallback, useState } from "react";
import ReactPlayer from "react-player/youtube";
import { useAppDispatch } from "@/store";
import { updateVideoProgress } from "@/store/progressSlice";
import { Play, Pause, Volume2, VolumeX, Maximize, SkipForward } from "lucide-react";
import { formatSeconds, cn } from "@/lib/utils";

interface VideoPlayerProps {
  lessonId: string;
  youtubeId?: string;
  cdnUrl?: string;
  initialPosition?: number;
  onComplete?: () => void;
}

export default function VideoPlayer({
  lessonId,
  youtubeId,
  cdnUrl,
  initialPosition = 0,
  onComplete,
}: VideoPlayerProps) {
  const dispatch = useAppDispatch();
  const playerRef = useRef<ReactPlayer>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [played, setPlayed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [seeking, setSeeking] = useState(false);
  const progressSaved = useRef(false);

  const url = youtubeId
    ? `https://www.youtube.com/watch?v=${youtubeId}`
    : cdnUrl ?? "";

  // Save progress periodically
  const saveProgress = useCallback(
    (fraction: number) => {
      const seconds = Math.floor(fraction * duration);
      dispatch(updateVideoProgress({
        lessonId,
        watch_percentage: Math.round(fraction * 100),
        last_position_seconds: seconds,
      }));
    },
    [dispatch, lessonId, duration]
  );

  // Skip to saved position on mount
  useEffect(() => {
    if (initialPosition > 0 && playerRef.current) {
      playerRef.current.seekTo(initialPosition, "seconds");
    }
  }, [initialPosition]);

  const handleProgress = ({ played: p }: { played: number }) => {
    if (!seeking) setPlayed(p);

    // Auto-save every 10% increment
    const pct = Math.floor(p * 10) * 10;
    if (pct > 0 && !progressSaved.current) {
      saveProgress(p);
    }

    if (p >= 0.9 && !progressSaved.current) {
      progressSaved.current = true;
      onComplete?.();
    }
  };

  const handleSeekMouseDown = () => setSeeking(true);
  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPlayed(parseFloat(e.target.value));
  };
  const handleSeekMouseUp = (e: React.MouseEvent<HTMLInputElement>) => {
    setSeeking(false);
    const val = parseFloat((e.target as HTMLInputElement).value);
    playerRef.current?.seekTo(val);
  };

  return (
    <div className="bg-black rounded-xl overflow-hidden shadow-lg">
      {/* Player */}
      <div className="relative aspect-video">
        {url ? (
          <ReactPlayer
            ref={playerRef}
            url={url}
            playing={playing}
            muted={muted}
            width="100%"
            height="100%"
            onProgress={handleProgress}
            onDuration={setDuration}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            progressInterval={5000}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-white text-sm opacity-50">
            No video source
          </div>
        )}

        {/* Click overlay for play/pause */}
        <div
          className="absolute inset-0 cursor-pointer"
          onClick={() => setPlaying(!playing)}
        />
      </div>

      {/* Controls */}
      <div className="bg-gray-900 px-4 py-3 space-y-2">
        {/* Seek bar */}
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={played}
          onMouseDown={handleSeekMouseDown}
          onChange={handleSeekChange}
          onMouseUp={handleSeekMouseUp}
          className="w-full h-1.5 accent-brand-500 cursor-pointer"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setPlaying(!playing)} className="text-white hover:text-brand-400">
              {playing ? <Pause size={20} /> : <Play size={20} />}
            </button>
            <button onClick={() => setMuted(!muted)} className="text-white hover:text-brand-400">
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <span className="text-xs text-gray-300">
              {formatSeconds(Math.floor(played * duration))} / {formatSeconds(Math.floor(duration))}
            </span>
          </div>
          <button
            onClick={() => playerRef.current?.seekTo(Math.min(played + 10 / duration, 1))}
            className="text-white hover:text-brand-400"
            title="Skip 10s"
          >
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
