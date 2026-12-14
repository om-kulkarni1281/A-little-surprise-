import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface MusicControlProps {
  isPlaying: boolean;
  isMuted: boolean;
  audioMissing: boolean;
  audioError: string | null;
  onTogglePlayPause: () => void;
  onToggleMute: () => void;
}

export const MusicControl: React.FC<MusicControlProps> = ({
  isPlaying,
  isMuted,
  audioMissing,
  audioError,
  onTogglePlayPause,
  onToggleMute,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-pink-100"
      title={audioError ?? undefined}
    >
      <Music className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />

      {isPlaying && !isMuted && !audioMissing && (
        <div
          className="flex h-3.5 items-end gap-[2px] px-0.5"
          aria-hidden="true"
        >
          {[0, 1, 2].map((bar) => (
            <motion.span
              key={bar}
              animate={
                prefersReducedMotion
                  ? { height: '8px' }
                  : { height: ['4px', '13px', '5px', '11px', '4px'] }
              }
              transition={{
                duration: 0.9,
                delay: bar * 0.18,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="w-[2.5px] rounded-full bg-pink-300"
            />
          ))}
        </div>
      )}

      {audioMissing ? (
        <span className="px-1 text-[11px] text-amber-200/90">
          Audio unavailable
        </span>
      ) : (
        <>
          <button
            type="button"
            onClick={onTogglePlayPause}
            aria-label={isPlaying ? 'Pause birthday song' : 'Play birthday song'}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-pink-300"
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[1px]" />
            )}
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute birthday song' : 'Mute birthday song'}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-pink-300"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5 text-rose-300" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-pink-200" />
            )}
          </button>
        </>
      )}
    </div>
  );
};
