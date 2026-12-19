import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { SITE_ASSETS } from '../data/content';

type RevealPhase = 'arrow' | 'pop' | 'celebration';

interface CinematicUnlockRevealProps {
  onEnter: () => void;
}

const HEADING_LETTERS = Array.from('HAPPY BIRTHDAY');

interface StageBalloon {
  id: number;
  left?: string;
  right?: string;
  bottom: string;
  size: number;
  depth: 'back' | 'front';
  enterX: number;
  enterY: number;
  delay: number;
  floatDuration: number;
  colorLight: string;
  colorMid: string;
  colorDark: string;
}

const STAGE_BALLOONS: StageBalloon[] = [
  // Left cluster (layered back & front)
  { id: 1, left: '4%', bottom: '8%', size: 68, depth: 'back', enterX: -90, enterY: 120, delay: 0.25, floatDuration: 4.8, colorLight: '#ffe4e6', colorMid: '#f472b6', colorDark: '#831843' },
  { id: 2, left: '11%', bottom: '28%', size: 84, depth: 'front', enterX: -110, enterY: 90, delay: 0.35, floatDuration: 5.4, colorLight: '#fef3c7', colorMid: '#f59e0b', colorDark: '#92400e' },
  { id: 3, left: '18%', bottom: '4%', size: 60, depth: 'back', enterX: -60, enterY: 140, delay: 0.45, floatDuration: 4.4, colorLight: '#f3e8ff', colorMid: '#c084fc', colorDark: '#581c87' },
  { id: 4, left: '6%', bottom: '56%', size: 54, depth: 'back', enterX: -80, enterY: 40, delay: 0.55, floatDuration: 5.1, colorLight: '#ffe4e6', colorMid: '#fb7185', colorDark: '#9f1239' },
  // Right cluster (layered back & front)
  { id: 5, right: '4%', bottom: '10%', size: 70, depth: 'back', enterX: 90, enterY: 120, delay: 0.3, floatDuration: 5.0, colorLight: '#ffe4e6', colorMid: '#fb7185', colorDark: '#881337' },
  { id: 6, right: '11%', bottom: '30%', size: 82, depth: 'front', enterX: 110, enterY: 90, delay: 0.4, floatDuration: 5.6, colorLight: '#fde68a', colorMid: '#eab308', colorDark: '#854d0e' },
  { id: 7, right: '18%', bottom: '5%', size: 58, depth: 'back', enterX: 60, enterY: 140, delay: 0.5, floatDuration: 4.6, colorLight: '#fce7f3', colorMid: '#ec4899', colorDark: '#831843' },
  { id: 8, right: '7%', bottom: '58%', size: 56, depth: 'back', enterX: 80, enterY: 40, delay: 0.6, floatDuration: 5.2, colorLight: '#f3e8ff', colorMid: '#d8b4fe', colorDark: '#6b21a8' },
];

const ARCH_LIGHTS = [
  { x: 105, y: 290 },
  { x: 116, y: 220 },
  { x: 145, y: 158 },
  { x: 192, y: 108 },
  { x: 252, y: 74 },
  { x: 320, y: 58 },
  { x: 388, y: 74 },
  { x: 448, y: 108 },
  { x: 495, y: 158 },
  { x: 524, y: 220 },
  { x: 535, y: 290 },
];

const GOLD_CONFETTI = [
  { id: 1, left: '14%', delay: 0.1, duration: 5.8, color: '#fde68a' },
  { id: 2, left: '26%', delay: 1.4, duration: 6.4, color: '#f9a8d4' },
  { id: 3, left: '38%', delay: 0.7, duration: 5.5, color: '#fef3c7' },
  { id: 4, left: '52%', delay: 2.0, duration: 6.2, color: '#fb7185' },
  { id: 5, left: '66%', delay: 0.4, duration: 5.9, color: '#fde68a' },
  { id: 6, left: '78%', delay: 1.7, duration: 6.6, color: '#e9d5ff' },
  { id: 7, left: '88%', delay: 1.0, duration: 5.7, color: '#fef3c7' },
];

const STAGE_SPARKLES = [
  { id: 1, left: '20%', top: '24%', size: 14, delay: 0.2 },
  { id: 2, left: '79%', top: '22%', size: 12, delay: 0.9 },
  { id: 3, left: '30%', top: '68%', size: 11, delay: 1.5 },
  { id: 4, left: '72%', top: '64%', size: 13, delay: 0.5 },
  { id: 5, left: '48%', top: '16%', size: 10, delay: 1.2 },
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
    color: i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#fb7185' : '#f9a8d4',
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
  const [isExiting, setIsExiting] = useState(false);
  const timersRef = useRef<number[]>([]);

  const isCompactViewport = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  }, []);

  const visibleBalloons = useMemo(
    () =>
      isCompactViewport
        ? STAGE_BALLOONS.filter((b) => [1, 2, 5, 6].includes(b.id))
        : STAGE_BALLOONS,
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

  const handleEnterClick = () => {
    if (isExiting) return;
    if (prefersReducedMotion) {
      onEnter();
      return;
    }
    setIsExiting(true);
    const t = window.setTimeout(() => {
      onEnter();
    }, 320);
    timersRef.current.push(t);
  };

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Birthday Reveal Celebration"
      initial={{ opacity: 0 }}
      animate={{ opacity: isExiting ? 0 : 1, scale: isExiting ? 1.03 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.38 }}
      style={{ perspective: '1200px' }}
      className="fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#1a0826]"
    >
      {/* Shared Romantic Sunset Background blended softly for continuity */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url('${SITE_ASSETS.background}')` }}
        className={`pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ${
          phase === 'celebration' ? 'opacity-45 brightness-95' : 'opacity-25 brightness-60'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(190,24,93,0.42),rgba(34,10,48,0.88)_62%,rgba(16,4,24,0.96))]"
      />

      {/* Ambient Cinematic Spotlight */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [1, 1.12, 1], opacity: [0.45, 0.78, 0.45] }
        }
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute h-[70vmax] w-[70vmax] rounded-full bg-[radial-gradient(circle,rgba(253,230,138,0.22),rgba(236,72,153,0.2)_40%,transparent_72%)] blur-2xl"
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
                <path
                  d="M90 132 Q80 158 96 180 Q108 198 88 218"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <path d="M84 128 L96 128 L90 136 Z" fill="#be123c" />
                <path
                  d="M90 128 C90 128 24 84 24 46 C24 22 44 8 64 14 C78 18 86 28 90 38 C94 28 102 18 116 14 C136 8 156 22 156 46 C156 84 90 128 90 128 Z"
                  fill="url(#heartBalloonGrad)"
                />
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
                <path d="M6 10 L30 22 L6 34 L16 22 Z" fill="#fbcfe8" opacity="0.92" />
                <path d="M18 12 L38 22 L18 32 L26 22 Z" fill="#fde68a" />
                <rect x="26" y="19.5" width="120" height="5" rx="2.5" fill="url(#goldenArrowGrad)" />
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
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="fixed inset-0 bg-[radial-gradient(circle_at_56%_36%,rgba(255,251,235,0.95),rgba(244,114,182,0.55)_45%,transparent_75%)]"
            />
            <motion.div
              initial={{ scale: 0.2, opacity: 1 }}
              animate={{ scale: 4.2, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="absolute top-[36%] left-[56%] h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-amber-200/90 shadow-[0_0_32px_rgba(251,191,36,0.9)]"
            />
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

      {/* SCENE 4 & 5 — Luxury 3D Birthday Celebration Stage */}
      <AnimatePresence>
        {phase === 'celebration' && (
          <motion.div
            key="celebration-scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{ perspective: '1200px' }}
            className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 text-center"
          >
            {/* Illuminated Golden Celebration Arch + Fairy Lights */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className="pointer-events-none fixed inset-x-0 bottom-0 flex justify-center"
            >
              <svg
                viewBox="0 0 640 420"
                className="h-[74vh] w-[96vw] max-w-[780px] opacity-90"
                fill="none"
              >
                <defs>
                  <linearGradient id="archGoldGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
                    <stop offset="50%" stopColor="#f9a8d4" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0.85" />
                  </linearGradient>
                  <radialGradient id="archGlow" cx="50%" cy="45%" r="50%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.16" />
                    <stop offset="60%" stopColor="#ec4899" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse cx="320" cy="240" rx="250" ry="190" fill="url(#archGlow)" />
                <path
                  d="M100 420 L100 280 C100 135 200 52 320 52 C440 52 540 135 540 280 L540 420"
                  stroke="url(#archGoldGrad)"
                  strokeWidth="2.5"
                />
                <path
                  d="M114 420 L114 282 C114 148 206 66 320 66 C434 66 526 148 526 282 L526 420"
                  stroke="rgba(253,230,138,0.32)"
                  strokeWidth="1.2"
                  strokeDasharray="6 6"
                />
                {ARCH_LIGHTS.map((pt, idx) => (
                  <motion.g key={idx}>
                    <circle cx={pt.x} cy={pt.y} r="9" fill="rgba(253,230,138,0.2)" />
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      r="3.8"
                      fill="#fef3c7"
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { opacity: [0.55, 1, 0.55], scale: [0.9, 1.25, 0.9] }
                      }
                      transition={{
                        duration: 2.2 + (idx % 3) * 0.5,
                        delay: idx * 0.16,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  </motion.g>
                ))}
              </svg>
            </motion.div>

            {/* Falling Golden Confetti & Ambient Sparkles */}
            {!prefersReducedMotion && (
              <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
                {GOLD_CONFETTI.map((c) => (
                  <motion.span
                    key={c.id}
                    style={{ left: c.left, top: '-20px', backgroundColor: c.color }}
                    animate={{
                      y: ['0vh', '108vh'],
                      x: [0, c.id % 2 === 0 ? 22 : -22, 0],
                      rotate: [0, 360],
                      rotateX: [0, 260],
                      opacity: [0, 0.9, 0.85, 0],
                    }}
                    transition={{
                      duration: c.duration,
                      delay: c.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="absolute h-2.5 w-1.5 rounded-sm shadow-[0_0_8px_rgba(253,230,138,0.5)]"
                  />
                ))}

                {STAGE_SPARKLES.map((sp) => (
                  <motion.div
                    key={sp.id}
                    style={{ left: sp.left, top: sp.top }}
                    animate={{
                      opacity: [0.25, 0.95, 0.25],
                      scale: [0.8, 1.2, 0.8],
                    }}
                    transition={{
                      duration: 3.1,
                      delay: sp.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute text-amber-200"
                  >
                    <Sparkles style={{ width: sp.size, height: sp.size }} />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Depth-Layered 3D Balloon Clusters (Back & Front) */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
              {visibleBalloons.map((b) => (
                <motion.div
                  key={b.id}
                  style={{
                    left: b.left,
                    right: b.right,
                    bottom: b.bottom,
                    zIndex: b.depth === 'front' ? 20 : 5,
                    filter: b.depth === 'back' ? 'blur(0.5px) brightness(0.9)' : undefined,
                  }}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { x: b.enterX, y: b.enterY, opacity: 0, scale: 0.78 }
                  }
                  animate={{
                    x: 0,
                    y: prefersReducedMotion ? 0 : [0, -14, 0],
                    rotate: prefersReducedMotion ? 0 : [0, b.id % 2 === 0 ? 4 : -4, 0],
                    opacity: 1,
                    scale: 1,
                  }}
                  transition={{
                    x: { duration: 1.0, delay: b.delay, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.8, delay: b.delay },
                    scale: { duration: 0.9, delay: b.delay, ease: 'easeOut' },
                    y: {
                      duration: b.floatDuration,
                      delay: b.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                    rotate: {
                      duration: b.floatDuration + 0.6,
                      delay: b.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                  }}
                  className="absolute"
                >
                  <svg
                    width={b.size}
                    height={Math.round(b.size * 1.48)}
                    viewBox="0 0 64 96"
                    className="drop-shadow-[0_16px_26px_rgba(12,2,22,0.5)]"
                  >
                    <defs>
                      <radialGradient id={`stage-balloon-${b.id}`} cx="32%" cy="26%" r="72%">
                        <stop offset="0%" stopColor={b.colorLight} stopOpacity="0.95" />
                        <stop offset="42%" stopColor={b.colorMid} />
                        <stop offset="100%" stopColor={b.colorDark} />
                      </radialGradient>
                    </defs>
                    <path
                      d="M32 62 Q24 78 36 94"
                      fill="none"
                      stroke="rgba(253,230,138,0.62)"
                      strokeWidth="1.5"
                    />
                    <ellipse cx="32" cy="31" rx="24" ry="28" fill={`url(#stage-balloon-${b.id})`} />
                    <path d="M27 58 L37 58 L32 64 Z" fill={b.colorDark} />
                    <ellipse
                      cx="22"
                      cy="20"
                      rx="5"
                      ry="10"
                      transform="rotate(-24 22 20)"
                      fill="rgba(255,255,255,0.45)"
                    />
                  </svg>
                </motion.div>
              ))}
            </div>

            {/* Translucent Glowing Heart Hero Balloon Behind Typography */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? { opacity: 0.45 } : { opacity: 0, scale: 0.65 }}
              animate={{
                opacity: [0.42, 0.56, 0.42],
                scale: prefersReducedMotion ? 1 : [1, 1.05, 1],
                y: prefersReducedMotion ? 0 : [0, -8, 0],
              }}
              transition={{
                delay: 0.65,
                duration: 4.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="pointer-events-none absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2"
            >
              <svg
                viewBox="0 0 200 190"
                className="h-56 w-60 drop-shadow-[0_0_52px_rgba(244,114,182,0.5)] sm:h-72 sm:w-80"
              >
                <defs>
                  <radialGradient id="heroGlassHeart" cx="38%" cy="30%" r="68%">
                    <stop offset="0%" stopColor="#fff1f2" stopOpacity="0.6" />
                    <stop offset="40%" stopColor="#f472b6" stopOpacity="0.32" />
                    <stop offset="85%" stopColor="#9d174d" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0.15" />
                  </radialGradient>
                </defs>
                <path
                  d="M100 164 C100 164 24 110 24 62 C24 30 48 14 74 22 C88 26 96 36 100 48 C104 36 112 26 126 22 C152 14 176 30 176 62 C176 110 100 164 100 164 Z"
                  fill="url(#heroGlassHeart)"
                  stroke="rgba(253,230,138,0.45)"
                  strokeWidth="1.8"
                />
                <ellipse
                  cx="62"
                  cy="54"
                  rx="11"
                  ry="22"
                  transform="rotate(-28 62 54)"
                  fill="rgba(255,255,255,0.28)"
                />
              </svg>
            </motion.div>

            {/* Center Stage Typography & Premium 3D CTA */}
            <div className="relative z-30 flex max-w-3xl flex-col items-center">
              <div className="flex flex-wrap items-center justify-center gap-x-2">
                <h1
                  aria-label="HAPPY BIRTHDAY"
                  className="font-handwritten glow-pink-text inline-flex flex-wrap items-center justify-center text-5xl leading-none font-bold tracking-wide text-cream drop-shadow-[0_10px_28px_rgba(236,72,153,0.45)] sm:text-7xl"
                >
                  {HEADING_LETTERS.map((char, idx) => (
                    <motion.span
                      key={`${char}-${idx}`}
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: 26, rotateX: 50, scale: 0.88 }
                      }
                      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                      transition={{
                        delay: prefersReducedMotion ? 0 : 0.45 + idx * 0.045,
                        duration: 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`inline-block ${char === ' ' ? 'w-3 sm:w-5' : ''}`}
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                  ))}
                  <motion.span
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      delay: prefersReducedMotion ? 0 : 1.15,
                      type: 'spring',
                      stiffness: 260,
                      damping: 16,
                    }}
                    className="ml-2 inline-flex items-center align-middle"
                  >
                    <Heart className="h-9 w-9 fill-rose-400 text-rose-200 drop-shadow-[0_0_16px_rgba(251,113,133,0.85)] sm:h-12 sm:w-12" />
                  </motion.span>
                </h1>
              </div>

              <motion.p
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: prefersReducedMotion ? 0 : 1.25,
                  duration: 0.6,
                  ease: 'easeOut',
                }}
                className="font-serif-romantic glow-gold-text mt-4 text-2xl tracking-wide text-amber-200 italic sm:text-4xl"
              >
                Today is your special day! ✨
              </motion.p>

              {/* Premium 3D Button */}
              <motion.button
                type="button"
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 20, scale: 0.92 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: prefersReducedMotion ? 0 : 1.55,
                  type: 'spring',
                  stiffness: 230,
                  damping: 18,
                }}
                whileHover={
                  prefersReducedMotion ? undefined : { y: -3, scale: 1.04 }
                }
                whileTap={
                  prefersReducedMotion ? undefined : { y: 1, scale: 0.97 }
                }
                onClick={handleEnterClick}
                className="relative mt-10 cursor-pointer overflow-hidden rounded-full border border-amber-200/60 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 px-9 py-4 text-base font-bold tracking-wide text-white shadow-[0_6px_0_rgba(131,24,67,0.75),0_18px_40px_rgba(236,72,153,0.5)] transition hover:shadow-[0_6px_0_rgba(131,24,67,0.75),0_22px_48px_rgba(251,191,36,0.5)] sm:text-lg"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent"
                />
                <span className="relative z-10 inline-flex items-center gap-2">
                  Enter Your Birthday World ❤️
                </span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
};
