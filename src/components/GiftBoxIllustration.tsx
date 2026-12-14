import React from 'react';
import { motion } from 'framer-motion';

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
  { box: string; boxDark: string; lid: string; ribbon: string; glow: string }
> = {
  rose: {
    box: '#f43f5e',
    boxDark: '#be123c',
    lid: '#fb7185',
    ribbon: '#fde68a',
    glow: 'rgba(244, 63, 94, 0.45)',
  },
  lavender: {
    box: '#a855f7',
    boxDark: '#7e22ce',
    lid: '#c084fc',
    ribbon: '#fbcfe8',
    glow: 'rgba(168, 85, 247, 0.45)',
  },
  gold: {
    box: '#f59e0b',
    boxDark: '#b45309',
    lid: '#fbbf24',
    ribbon: '#fff1f2',
    glow: 'rgba(251, 191, 36, 0.5)',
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
  const p = PALETTES[colorScheme];

  return (
    <div
      className={`relative flex items-center justify-center select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{ filter: `drop-shadow(0 12px 24px ${p.glow})` }}
    >
      <svg viewBox="0 0 160 160" className="h-full w-full overflow-visible">
        {/* Golden sparkle burst when opened */}
        {isOpen && (
          <motion.g
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: [0, 1, 0.85], scale: [0.5, 1.25, 1.05] }}
            transition={{ duration: 0.6 }}
          >
            <circle cx="80" cy="48" r="34" fill="rgba(253, 230, 138, 0.22)" />
            <text x="44" y="34" fontSize="16">✨</text>
            <text x="102" y="30" fontSize="16">✨</text>
            <text x="74" y="18" fontSize="18">💖</text>
          </motion.g>
        )}

        {/* Box base */}
        <rect
          x="30"
          y="64"
          width="100"
          height="76"
          rx="10"
          fill={p.box}
        />
        <rect
          x="30"
          y="64"
          width="100"
          height="14"
          fill={p.boxDark}
          opacity="0.35"
        />
        {/* Vertical ribbon on base */}
        <rect x="72" y="64" width="16" height="76" fill={p.ribbon} />

        {/* Heart tag */}
        {showTag && (
          <g transform="translate(106, 86) rotate(12)">
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="#fff1f2"
              stroke="#fb7185"
              strokeWidth="1.5"
            />
          </g>
        )}

        {/* Animated Lid + Bow */}
        <motion.g
          initial={false}
          animate={
            isOpen
              ? { y: -30, x: -12, rotate: -18 }
              : { y: 0, x: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 210, damping: 16 }}
          style={{ originX: '30px', originY: '60px' }}
        >
          {/* Lid */}
          <rect
            x="22"
            y="46"
            width="116"
            height="24"
            rx="8"
            fill={p.lid}
          />
          <rect x="72" y="46" width="16" height="24" fill={p.ribbon} />

          {/* Bow loops */}
          <motion.g
            animate={isOpen ? { scaleX: 1.25, opacity: 0.7 } : { scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            style={{ originX: '80px', originY: '46px' }}
          >
            <ellipse
              cx="63"
              cy="37"
              rx="17"
              ry="10"
              transform="rotate(-20 63 37)"
              fill="none"
              stroke={p.ribbon}
              strokeWidth="6"
            />
            <ellipse
              cx="97"
              cy="37"
              rx="17"
              ry="10"
              transform="rotate(20 97 37)"
              fill="none"
              stroke={p.ribbon}
              strokeWidth="6"
            />
            <circle cx="80" cy="43" r="7" fill={p.ribbon} />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};
