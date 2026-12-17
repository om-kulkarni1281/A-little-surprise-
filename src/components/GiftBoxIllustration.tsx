import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type GiftColorScheme = 'rose' | 'lavender' | 'gold';

interface GiftBoxIllustrationProps {
  colorScheme?: GiftColorScheme;
  isOpen?: boolean;
  size?: 'sm' | 'md' | 'lg';
  showTag?: boolean;
  className?: string;
}

const PALETTES: Record<
  GiftColorScheme,
  {
    front: string;
    side: string;
    lid: string;
    lidTop: string;
    ribbon: string;
    glow: string;
  }
> = {
  rose: {
    front: 'linear-gradient(155deg, #fb7185 0%, #f43f5e 60%, #be123c 100%)',
    side: '#9f1239',
    lid: 'linear-gradient(145deg, #fda4af 0%, #fb7185 55%, #e11d48 100%)',
    lidTop: '#fecdd3',
    ribbon: '#fde68a',
    glow: 'rgba(244, 63, 94, 0.5)',
  },
  lavender: {
    front: 'linear-gradient(155deg, #c084fc 0%, #a855f7 60%, #7e22ce 100%)',
    side: '#6b21a8',
    lid: 'linear-gradient(145deg, #e9d5ff 0%, #c084fc 55%, #9333ea 100%)',
    lidTop: '#f3e8ff',
    ribbon: '#fbcfe8',
    glow: 'rgba(168, 85, 247, 0.5)',
  },
  gold: {
    front: 'linear-gradient(155deg, #fbbf24 0%, #f59e0b 60%, #b45309 100%)',
    side: '#92400e',
    lid: 'linear-gradient(145deg, #fde68a 0%, #fbbf24 55%, #d97706 100%)',
    lidTop: '#fef3c7',
    ribbon: '#fff1f2',
    glow: 'rgba(251, 191, 36, 0.55)',
  },
};

const SIZE_CLASSES = {
  sm: 'w-28 h-28 sm:w-32 sm:h-32',
  md: 'w-32 h-32 sm:w-40 sm:h-40',
  lg: 'w-44 h-44 sm:w-52 sm:h-52',
};

export const GiftBoxIllustration: React.FC<GiftBoxIllustrationProps> = ({
  colorScheme = 'rose',
  isOpen = false,
  size = 'md',
  showTag = false,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const p = PALETTES[colorScheme];

  return (
    <div
      style={{
        perspective: '750px',
        filter: `drop-shadow(0 16px 26px ${p.glow})`,
      }}
      className={`relative flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
    >
      <div
        style={{ transformStyle: 'preserve-3d' }}
        className="relative flex h-[76%] w-[78%] flex-col items-center justify-end"
      >
        {/* Golden Light Rays & Sparkles rising when opened */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.6, y: 12 }}
            animate={{ opacity: 1, scale: 1.1, y: -18 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="pointer-events-none absolute -top-6 z-20 flex flex-col items-center"
          >
            <div className="h-12 w-20 rounded-full bg-amber-200/45 blur-md" />
            <div className="absolute -top-2 flex gap-3 text-base sm:text-lg">
              <span>✨</span>
              <span>💖</span>
              <span>✨</span>
            </div>
          </motion.div>
        )}

        {/* 3D Hinged Lid + Bow */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? prefersReducedMotion
                ? { y: -22, opacity: 0.9 }
                : { y: -22, rotateX: -112, rotateZ: -8 }
              : { y: 0, rotateX: 0, rotateZ: 0 }
          }
          transition={{ type: 'spring', stiffness: 200, damping: 16 }}
          style={{
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            background: p.lid,
          }}
          className="relative z-30 -mb-1 h-[24%] w-[112%] rounded-lg border-t border-white/40 shadow-[0_6px_14px_rgba(0,0,0,0.35)]"
        >
          {/* Satin Bow */}
          <div className="pointer-events-none absolute -top-4 left-1/2 flex -translate-x-1/2 items-center">
            <span
              style={{ borderColor: p.ribbon }}
              className="h-4 w-5 -rotate-12 rounded-full border-[4px] bg-transparent shadow-sm"
            />
            <span
              style={{ backgroundColor: p.ribbon }}
              className="-mx-1.5 z-10 h-3.5 w-3.5 rounded-full shadow-sm"
            />
            <span
              style={{ borderColor: p.ribbon }}
              className="h-4 w-5 rotate-12 rounded-full border-[4px] bg-transparent shadow-sm"
            />
          </div>

          {/* Lid Vertical Ribbon */}
          <div
            style={{ backgroundColor: p.ribbon }}
            className="mx-auto h-full w-[14%]"
          />
        </motion.div>

        {/* 3D Box Body */}
        <div
          style={{
            background: p.front,
            transformStyle: 'preserve-3d',
          }}
          className="relative z-10 h-[66%] w-full overflow-visible rounded-b-xl border-t border-black/15 shadow-[inset_0_8px_14px_rgba(0,0,0,0.22),0_12px_24px_rgba(10,2,18,0.45)]"
        >
          {/* Subtle 3D Right Side Depth Edge */}
          <div
            style={{
              backgroundColor: p.side,
              transform: 'rotateY(35deg) translateX(4px)',
            }}
            className="pointer-events-none absolute right-0 top-0 -z-10 h-full w-3 rounded-r-lg opacity-85"
          />

          {/* Vertical Satin Ribbon */}
          <div
            style={{ backgroundColor: p.ribbon }}
            className="mx-auto h-full w-[16%] shadow-sm"
          />

          {/* Optional Hanging Heart Tag */}
          {showTag && (
            <div
              className="absolute right-2.5 top-3 flex h-7 w-7 rotate-12 items-center justify-center rounded-full border border-rose-300 bg-rose-50 text-xs shadow-md"
              aria-hidden="true"
            >
              ❤️
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
