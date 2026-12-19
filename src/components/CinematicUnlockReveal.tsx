import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

type RevealPhase = 'arrow' | 'pop' | 'celebration';

interface CinematicUnlockRevealProps {
  onEnter: () => void;
}

const RISING_BALLOONS = [
  { id: 1, left: '6%', size: 64, delay: 0.0, duration: 7.5, color1: '#fb7185', color2: '#be123c' },
  { id: 2, left: '16%', size: 52, delay: 0.9, duration: 8.6, color1: '#fde68a', color2: '#d97706' },
  { id: 3, left: '27%', size: 70, delay: 0.4, duration: 7.2, color1: '#f9a8d4', color2: '#db2777' },
  { id: 4, left: '42%', size: 56, delay: 1.5, duration: 8.4, color1: '#e9d5ff', color2: '#7e22ce' },
  { id: 5, left: '58%', size: 62, delay: 0.6, duration: 7.8, color1: '#fda4af', color2: '#e11d48' },
  { id: 6, left: '72%', size: 50, delay: 1.2, duration: 8.8, color1: '#fcd34d', color2: '#b45309' },
  { id: 7, left: '83%', size: 68, delay: 0.2, duration: 7.4, color1: '#f472b6', color2: '#9d174d' },
  { id: 8, left: '92%', size: 54, delay: 1.8, duration: 8.2, color1: '#fbcfe8', color2: '#be185d' },
];

const POP_PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2;
  const distance = 90 + (i % 4) * 52;
  return {
    id: i,
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
    kind: i % 4 === 0 ? 'heart' : i % 3 === 0 ? 'ribbon' : 'sparkle',
    color:
      i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#fb7185' : '#f9a8d4',
    scale: 0.7 + (i % 3) * 0.35,
  };
});

const ARROW_TRAIL = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  delay: i * 0.08,
  size: 12 - i * 1.1,
}));

export const CinematicUnlockReveal: React.FC<CinematicUnlockRevealProps> = ({
  onEnter,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<RevealPhase>(
    prefersReducedMotion ? 'celebration' : 'arrow'
  );
  const timersRef = useRef<number[]>([]);

  const isCompactViewport = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  }, []);

  const visibleBalloons = useMemo(
    () => (isCompactViewport ? RISING_BALLOONS.slice(0, 6) : RISING_BALLOONS),
    [isCompactViewport]
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (!prefersReducedMotion) {
      const popTimer = window.setTimeout(() => {
        setPhase('pop');
        try {
          confetti({
            particleCount: isCompactViewport ? 55 : 95,
            spread: 100,
            origin: { x: 0.56, y: 0.42 },
            colors: ['#fb7185', '#ec4899', '#fde68a', '#e9d5ff', '#ffffff'],
          });
        } catch {
          // Ignore canvas-confetti errors in non-canvas environments
        }
      }, 1550);

      const celebrateTimer = window.setTimeout(() => {
        setPhase('celebration');
      }, 2150);

      timersRef.current = [popTimer, celebrateTimer];
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, [prefersReducedMotion, isCompactViewport]);

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Birthday Reveal Celebration"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      style={{ perspective: '1200px' }}
      className="fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_40%,rgba(190,24,93,0.45),rgba(42,14,58,0.96)_62%,rgba(18,5,28,0.99))]"
    >
      {/* Ambient Cinematic Spotlight */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [1, 1.12, 1], opacity: [0.45, 0.72, 0.45] }
        }
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-[65vmax] w-[65vmax] rounded-full bg-[radial-gradient(circle,rgba(253,230,138,0.22),rgba(236,72,153,0.18)_42%,transparent_72%)] blur-2xl"
      />

      {/* SCENE 2 — Curved Magical Arrow Flight & Heart Balloon */}
      <AnimatePresence>
        {phase === 'arrow' && (
          <motion.div
            key="arrow-scene"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none relative h-full w-full"
          >
            {/* Destination: Floating Pink Heart-Shaped Balloon */}
            <motion.div
              initial={{ scale: 0.4, opacity: 0, y: 30 }}
              animate={{
                scale: [0.4, 1.06, 1],
                opacity: 1,
                y: [0, -10, 0],
              }}
              transition={{
                scale: { duration: 0.65, ease: 'easeOut' },
                opacity: { duration: 0.45 },
                y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
              }}
              className="absolute top-[36%] left-[56%] -translate-x-1/2 -translate-y-1/2"
            >
              <svg
                viewBox="0 0 180 220"
                className="h-44 w-36 drop-shadow-[0_0_38px_rgba(244,63,94,0.75)] sm:h-56 sm:w-44"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="heartBalloonGrad" cx="35%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="#ffe4e6" />
                    <stop offset="35%" stopColor="#fb7185" />
                    <stop offset="80%" stopColor="#e11d48" />
                    <stop offset="100%" stopColor="#9f1239" />
                  </radialGradient>
                </defs>
                {/* Curling golden string */}
                <path
                  d="M90 132 Q80 158 96 180 Q108 198 88 218"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                {/* Balloon knot */}
                <path d="M84 128 L96 128 L90 136 Z" fill="#be123c" />
                {/* Heart Balloon Body */}
                <path
                  d="M90 128 C90 128 24 84 24 46 C24 22 44 8 64 14 C78 18 86 28 90 38 C94 28 102 18 116 14 C136 8 156 22 156 46 C156 84 90 128 90 128 Z"
                  fill="url(#heartBalloonGrad)"
                />
                {/* Glossy highlight */}
                <ellipse
                  cx="56"
                  cy="42"
                  rx="11"
                  ry="20"
                  transform="rotate(-28 56 42)"
                  fill="rgba(255,255,255,0.42)"
                />
              </svg>
            </motion.div>

            {/* Curved Glowing Golden Magical Arrow */}
            <motion.div
              initial={{
                left: '-12%',
                top: '76%',
                rotate: -36,
                scale: 0.78,
                opacity: 0,
              }}
              animate={{
                left: ['-12%', '16%', '36%', '51%'],
                top: ['76%', '54%', '39%', '36%'],
                rotate: [-36, -24, -10, 4],
                scale: [0.78, 1.05, 1.08, 1.0],
                opacity: [0, 1, 1, 1],
              }}
              transition={{
                duration: 1.5,
                ease: [0.22, 0.85, 0.35, 1],
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              {/* Trailing Golden Sparkles */}
              <div className="pointer-events-none absolute top-1/2 right-full mr-1 flex -translate-y-1/2 items-center gap-2">
                {ARROW_TRAIL.map((t) => (
                  <motion.span
                    key={t.id}
                    animate={{ opacity: [0.9, 0.2, 0.9], scale: [1, 0.6, 1] }}
                    transition={{
                      duration: 0.55,
                      delay: t.delay,
                      repeat: Infinity,
                    }}
                    style={{ width: t.size, height: t.size }}
                    className="rounded-full bg-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.95)]"
                  />
                ))}
              </div>

              {/* 3D Golden Arrow SVG */}
              <svg
                viewBox="0 0 180 44"
                className="h-11 w-40 drop-shadow-[0_0_18px_rgba(251,191,36,0.95)] sm:h-14 sm:w-52"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="goldenArrowGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#f59e0b" />
                    <stop offset="55%" stopColor="#fde68a" />
                    <stop offset="100%" stopColor="#fffbeb" />
                  </linearGradient>
                </defs>
                {/* Feather fletching */}
                <path d="M6 10 L30 22 L6 34 L16 22 Z" fill="#fbcfe8" opacity="0.92" />
                <path d="M18 12 L38 22 L18 32 L26 22 Z" fill="#fde68a" />
                {/* Shaft */}
                <rect x="26" y="19.5" width="120" height="5" rx="2.5" fill="url(#goldenArrowGrad)" />
                {/* Glowing heart-tipped arrowhead */}
                <path d="M138 6 L176 22 L138 38 L148 22 Z" fill="url(#goldenArrowGrad)" />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCENE 3 — Magical Heart Balloon Pop Burst + Flash */}
      <AnimatePresence>
        {phase === 'pop' && (
          <motion.div
            key="pop-scene"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none relative flex h-full w-full items-center justify-center"
          >
            {/* Brief celebratory flash */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="fixed inset-0 bg-[radial-gradient(circle_at_56%_36%,rgba(255,251,235,0.95),rgba(244,114,182,0.55)_45%,transparent_75%)]"
            />

            {/* Shockwave Ring */}
            <motion.div
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 4.2, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="absolute top-[36%] left-[56%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-200/90 shadow-[0_0_32px_rgba(251,191,36,0.9)]"
            />

            {/* Glitter, Hearts & Ribbon Explosion */}
            <div className="absolute top-[36%] left-[56%] -translate-x-1/2 -translate-y-1/2">
              {POP_PARTICLES.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.3, rotate: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y,
                    opacity: [1, 1, 0],
                    scale: [0.3, p.scale, 0.2],
                    rotate: p.rotate,
                  }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  {p.kind === 'heart' ? (
                    <Heart
                      className="h-5 w-5"
                      style={{ color: p.color, fill: p.color }}
                    />
                  ) : p.kind === 'ribbon' ? (
                    <span
                      className="block h-2 w-5 rounded-full"
                      style={{ backgroundColor: p.color }}
                    />
                  ) : (
                    <Sparkles className="h-4 w-4" style={{ color: p.color }} />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SCENE 4 & 5 — Full-Screen Birthday Celebration & Enter CTA */}
      <AnimatePresence>
        {phase === 'celebration' && (
          <motion.div
            key="celebration-scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55 }}
            className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center"
          >
            {/* Floating Colorful Birthday Balloons */}
            {!prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 overflow-hidden"
              >
                {visibleBalloons.map((b) => (
                  <motion.div
                    key={b.id}
                    style={{ left: b.left, bottom: '-120px' }}
                    animate={{
                      y: ['0vh', '-128vh'],
                      x: [0, b.id % 2 === 0 ? 18 : -18, 0],
                      rotate: [0, b.id % 2 === 0 ? 6 : -6, 0],
                    }}
                    transition={{
                      duration: b.duration,
                      delay: b.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute -translate-x-1/2"
                  >
                    <svg
                      width={b.size}
                      height={Math.round(b.size * 1.45)}
                      viewBox="0 0 60 88"
                      className="drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]"
                    >
                      <defs>
                        <radialGradient id={`balloon-${b.id}`} cx="35%" cy="28%" r="70%">
                          <stop offset="0%" stopColor="#fff5f7" stopOpacity="0.9" />
                          <stop offset="35%" stopColor={b.color1} />
                          <stop offset="100%" stopColor={b.color2} />
                        </radialGradient>
                      </defs>
                      <path
                        d="M30 58 Q25 72 34 86"
                        fill="none"
                        stroke="rgba(253,230,138,0.65)"
                        strokeWidth="1.4"
                      />
                      <ellipse cx="30" cy="30" rx="22" ry="26" fill={`url(#balloon-${b.id})`} />
                      <path d="M26 55 L34 55 L30 60 Z" fill={b.color2} />
                      <ellipse
                        cx="22"
                        cy="20"
                        rx="4.5"
                        ry="9"
                        transform="rotate(-24 22 20)"
                        fill="rgba(255,255,255,0.42)"
                      />
                    </svg>
                  </motion.div>
                ))}
              </div>
            )}

            {/* 3D Animated Celebration Typography */}
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, scale: 0.78, y: 28, rotateX: 18 }
              }
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative z-10 flex max-w-2xl flex-col items-center"
            >
              <motion.span
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-white/10 px-4 py-1 text-[11px] font-semibold tracking-[0.26em] text-amber-200 uppercase backdrop-blur-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Unlocked With Love
                <Sparkles className="h-3.5 w-3.5" />
              </motion.span>

              <h1 className="font-handwritten glow-pink-text text-5xl leading-tight font-bold text-cream drop-shadow-[0_12px_36px_rgba(236,72,153,0.55)] sm:text-7xl">
                HAPPY BIRTHDAY ❤️
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.55 }}
                className="font-serif-romantic glow-gold-text mt-3 text-2xl text-amber-200 italic sm:text-4xl"
              >
                Today is your special day! ✨
              </motion.p>

              <motion.button
                type="button"
                initial={{ opacity: 0, y: 18, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.55, type: 'spring', stiffness: 240, damping: 18 }}
                whileHover={prefersReducedMotion ? undefined : { scale: 1.05, y: -2 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.96 }}
                onClick={onEnter}
                className="cta-glow-btn mt-10 cursor-pointer rounded-full px-9 py-4 text-base font-bold tracking-wide text-white shadow-[0_12px_34px_rgba(236,72,153,0.5)] sm:text-lg"
              >
                Enter Your Birthday World ❤️
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
};
