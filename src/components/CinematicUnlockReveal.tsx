import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { SITE_ASSETS } from '../data/content';

type RevealPhase = 'arrow' | 'pop' | 'celebration';
type CandleState = 'lit' | 'blown';

interface CinematicUnlockRevealProps {
  onEnter: () => void;
}

const HEADING_LETTERS = Array.from('HAPPY BIRTHDAY');

// Exact wick tip coordinates inside the 16:9 luxury-birthday-room.jpg photograph
const CANDLE_WICKS = [
  { id: 1, left: '47.5%', top: '30.8%', delay: 0.0 },
  { id: 2, left: '50.0%', top: '29.8%', delay: 0.14 },
  { id: 3, left: '52.5%', top: '30.8%', delay: 0.28 },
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

const AMBIENT_DUST = [
  { id: 1, left: '16%', top: '24%', delay: 0.2, duration: 4.5 },
  { id: 2, left: '84%', top: '20%', delay: 1.1, duration: 5.0 },
  { id: 3, left: '28%', top: '42%', delay: 0.8, duration: 4.8 },
  { id: 4, left: '74%', top: '38%', delay: 1.7, duration: 4.3 },
  { id: 5, left: '62%', top: '22%', delay: 0.5, duration: 5.2 },
];

interface PortraitFrameProps {
  tilt: { x: number; y: number };
  prefersReducedMotion: boolean;
  className?: string;
}

const PortraitFrame: React.FC<PortraitFrameProps> = ({
  tilt,
  prefersReducedMotion,
  className = '',
}) => (
  <motion.div
    initial={
      prefersReducedMotion
        ? { opacity: 1 }
        : { opacity: 0, scale: 0.96, y: 10, rotate: 1.5 }
    }
    animate={{
      opacity: 1,
      scale: 1,
      y: 0,
      rotate: 1.5,
      rotateX: prefersReducedMotion ? 0 : tilt.x * 0.4,
      rotateY: prefersReducedMotion ? 0 : tilt.y * 0.4,
    }}
    transition={{
      opacity: { duration: 0.75, delay: 0.35 },
      scale: { duration: 0.7, delay: 0.35, ease: 'easeOut' },
      y: { duration: 0.7, delay: 0.35, ease: 'easeOut' },
      rotateX: { duration: 0.3, ease: 'easeOut' },
      rotateY: { duration: 0.3, ease: 'easeOut' },
    }}
    style={{ transformStyle: 'preserve-3d' }}
    className={`relative select-none ${className}`}
  >
    {/* Slim champagne-gold frame nestled on the table */}
    <div
      className="relative rounded-[3px] p-[3px] shadow-[0_14px_26px_rgba(0,0,0,0.68),0_0_14px_rgba(251,191,36,0.16)] sm:p-[4px]"
      style={{
        background:
          'linear-gradient(135deg, #f3e3c8 0%, #c8a26e 38%, #ecd8b8 68%, #9c794c 100%)',
      }}
    >
      {/* Refined cream inner mat */}
      <div className="rounded-[1px] border border-amber-100/50 bg-[#f9f2e7] p-[2px] shadow-inner">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[1px] bg-[#24102b]">
          <img
            src={SITE_ASSETS.birthdayPortrait}
            alt="Birthday portrait"
            className="h-full w-full object-cover object-[center_18%] brightness-[0.94] contrast-[1.03]"
            draggable={false}
          />
          {/* Subtle warm candlelight reflection & bottom flower-depth blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-amber-100/12"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] bg-gradient-to-t from-[#2a0f1f]/65 via-[#2a0f1f]/20 to-transparent"
          />
        </div>
      </div>
    </div>

    {/* Grounded soft contact shadow matching table surface */}
    <div
      aria-hidden="true"
      className="pointer-events-none mx-auto -mt-1 h-2 w-[90%] rounded-[50%] bg-black/55 blur-[4px]"
    />
  </motion.div>
);

export const CinematicUnlockReveal: React.FC<CinematicUnlockRevealProps> = ({
  onEnter,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<RevealPhase>('arrow');
  const [candleState, setCandleState] = useState<CandleState>('lit');
  const [isExiting, setIsExiting] = useState(false);
  const [portraitTilt, setPortraitTilt] = useState({ x: 0, y: 0 });

  const timersRef = useRef<number[]>([]);
  const popTriggeredRef = useRef(false);
  const celebrationTriggeredRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const webAudioCtxRef = useRef<AudioContext | null>(null);

  const isCompactViewport = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  }, []);

  const stopAudio = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {
        // Ignore in non-media test environments
      }
    }
    if (webAudioCtxRef.current) {
      webAudioCtxRef.current.close().catch(() => {});
      webAudioCtxRef.current = null;
    }
  }, []);

  const playBalloonPopSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      // Soft balloon pop thump
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);

      // Gentle sparkle chime
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'triangle';
      chime.frequency.setValueAtTime(880, now + 0.04);
      chime.frequency.exponentialRampToValueAtTime(1320, now + 0.35);
      chimeGain.gain.setValueAtTime(0.001, now + 0.04);
      chimeGain.gain.exponentialRampToValueAtTime(0.08, now + 0.08);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now + 0.04);
      chime.stop(now + 0.44);

      window.setTimeout(() => {
        ctx.close().catch(() => {});
      }, 600);
    } catch {
      // Gracefully ignore when Web Audio is unavailable
    }
  }, []);

  const triggerCelebration = useCallback(() => {
    if (celebrationTriggeredRef.current) return;
    celebrationTriggeredRef.current = true;
    setPhase('celebration');
  }, []);

  const triggerBalloonPop = useCallback(() => {
    if (popTriggeredRef.current) return;
    popTriggeredRef.current = true;
    setPhase('pop');
    playBalloonPopSound();

    try {
      confetti({
        particleCount: isCompactViewport ? 60 : 105,
        spread: 105,
        origin: { x: 0.56, y: 0.38 },
        colors: ['#fb7185', '#ec4899', '#fde68a', '#e9d5ff', '#ffffff'],
      });
    } catch {
      // Ignore canvas-confetti errors in non-canvas environments
    }

    // Safety fallback if shockwave onAnimationComplete doesn't fire (e.g. background tab)
    const fallbackCelebrate = window.setTimeout(
      triggerCelebration,
      prefersReducedMotion ? 450 : 750
    );
    timersRef.current.push(fallbackCelebrate);
  }, [isCompactViewport, playBalloonPopSound, prefersReducedMotion, triggerCelebration]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Safety fallback if arrow onAnimationComplete doesn't fire (e.g. background tab / jsdom)
    const fallbackPop = window.setTimeout(
      triggerBalloonPop,
      prefersReducedMotion ? 900 : 1800
    );
    timersRef.current.push(fallbackPop);

    return () => {
      document.body.style.overflow = prevOverflow;
      stopAudio();
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, [prefersReducedMotion, stopAudio, triggerBalloonPop]);

  const playWebAudioFallback = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (webAudioCtxRef.current) {
        webAudioCtxRef.current.close().catch(() => {});
      }
      const ctx = new AudioCtx();
      webAudioCtxRef.current = ctx;

      const beat = 0.45;
      const notes: [number, number][] = [
        [261.63, 0.75], [261.63, 0.25], [293.66, 1.0], [261.63, 1.0], [349.23, 1.0], [329.63, 2.0],
        [261.63, 0.75], [261.63, 0.25], [293.66, 1.0], [261.63, 1.0], [392.0, 1.0], [349.23, 2.0],
      ];

      let time = ctx.currentTime + 0.05;
      for (const [freq, beats] of notes) {
        const dur = beats * beat;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.exponentialRampToValueAtTime(0.16, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.92);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + dur);
        time += dur;
      }
    } catch {
      // Ignore audio failures gracefully
    }
  }, []);

  const handleBlowCandles = () => {
    if (candleState === 'blown') return;
    setCandleState('blown');

    try {
      confetti({
        particleCount: isCompactViewport ? 60 : 110,
        spread: 95,
        origin: { y: 0.34 },
        colors: ['#fde68a', '#fb7185', '#f9a8d4', '#fffbeb'],
      });
    } catch {
      // Ignore canvas-confetti errors
    }

    const el = audioRef.current;
    if (el) {
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playWebAudioFallback());
      }
    } else {
      playWebAudioFallback();
    }
  };

  const handleEnterClick = () => {
    if (isExiting) return;
    stopAudio();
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
      animate={{ opacity: isExiting ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.38 }}
      className="fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#14051f]"
    >
      {/* SCENE 2 — Curved Magical Arrow Flight & Heart Balloon (preserved) */}
      <AnimatePresence>
        {phase === 'arrow' && (
          <motion.div
            key="arrow-scene"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none relative h-full w-full bg-[radial-gradient(circle_at_50%_40%,rgba(190,24,93,0.4),rgba(28,8,40,0.96)_65%,rgba(14,4,22,0.99))]"
          >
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

            <motion.div
              initial={{
                left: '14%',
                top: '64%',
                rotate: -32,
                scale: 0.82,
                opacity: 0,
              }}
              animate={{
                left: ['14%', '28%', '42%', '51%'],
                top: ['64%', '52%', '42%', '36%'],
                rotate: [-32, -22, -10, 4],
                scale: [0.82, 1.05, 1.08, 1.0],
                opacity: [0, 1, 1, 1],
              }}
              transition={{
                duration: prefersReducedMotion ? 0.85 : 1.55,
                ease: [0.22, 0.85, 0.35, 1],
              }}
              onAnimationComplete={triggerBalloonPop}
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

      {/* SCENE 3 — Heart Balloon Pop Burst + Flash (preserved) */}
      <AnimatePresence>
        {phase === 'pop' && (
          <motion.div
            key="pop-scene"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none relative flex h-full w-full items-center justify-center bg-[#1c072b]"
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
              transition={{ duration: prefersReducedMotion ? 0.4 : 0.65, ease: 'easeOut' }}
              onAnimationComplete={triggerCelebration}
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

      {/* SCENE 4 & 5 — Photorealistic Luxury Birthday Room */}
      <AnimatePresence>
        {phase === 'celebration' && (
          <motion.div
            key="celebration-scene"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65 }}
            onPointerMove={(e) => {
              if (prefersReducedMotion) return;
              const nx = e.clientX / window.innerWidth - 0.5;
              const ny = e.clientY / window.innerHeight - 0.5;
              setPortraitTilt({ x: -ny * 6, y: nx * 8 });
            }}
            className="relative flex h-full w-full flex-col items-center justify-between overflow-y-auto overflow-x-hidden"
          >
            {/* Full-bleed softly blurred backdrop so portrait & ultrawide screens stay seamless */}
            <div
              aria-hidden="true"
              style={{ backgroundImage: `url('${SITE_ASSETS.luxuryBirthdayRoom}')` }}
              className="pointer-events-none fixed inset-0 scale-110 bg-cover bg-center bg-no-repeat blur-xl brightness-55"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#170624]/85 via-transparent to-[#14051f]/90"
            />

            {/* Crisp Centered 16:9 Photorealistic Room + Pixel-Locked Candle Flames */}
            <div className="pointer-events-none fixed inset-0 flex items-center justify-center">
              <div className="relative aspect-video w-full max-w-[1600px]">
                <img
                  src={SITE_ASSETS.luxuryBirthdayRoom}
                  alt="Luxury romantic birthday celebration table with cake, candles, roses, and gift boxes"
                  className="block h-full w-full select-none object-cover shadow-[0_0_80px_rgba(0,0,0,0.6)]"
                />

                {/* Subtle top vignette for crisp typography contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[34%] bg-gradient-to-b from-[#14051f]/80 via-[#14051f]/35 to-transparent"
                />

                {/* 3 Realistic Animated Candle Flames locked to the 3 candle wick tips */}
                {CANDLE_WICKS.map((wick) => (
                  <div
                    key={wick.id}
                    style={{ left: wick.left, top: wick.top }}
                    className="absolute -translate-x-1/2 -translate-y-full"
                  >
                    <AnimatePresence mode="wait">
                      {candleState === 'lit' ? (
                        <motion.div
                          key="flame"
                          initial={{ opacity: 0, scale: 0.4 }}
                          animate={{
                            opacity: 1,
                            scale: prefersReducedMotion
                              ? 1
                              : [1, 1.1, 0.96, 1.08, 1],
                            rotate: prefersReducedMotion ? 0 : [-2, 2, -1.5, 2, -2],
                          }}
                          exit={{ opacity: 0, scale: 0.15, y: -6 }}
                          transition={{
                            opacity: { duration: 0.35 },
                            scale: {
                              duration: 0.9 + wick.delay,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            },
                            rotate: {
                              duration: 1.1 + wick.delay,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            },
                          }}
                          className="relative flex items-center justify-center"
                        >
                          {/* Soft warm halo */}
                          <span className="absolute h-9 w-9 rounded-full bg-amber-300/35 blur-md sm:h-11 sm:w-11" />
                          {/* Outer teardrop flame */}
                          <span className="relative h-5 w-2.5 rounded-full bg-gradient-to-t from-sky-300/70 via-amber-400 to-yellow-100 shadow-[0_0_16px_rgba(251,191,36,0.95)] sm:h-6 sm:w-3" />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="smoke"
                          initial={{ opacity: 0.75, y: 0, scale: 0.6 }}
                          animate={{ opacity: 0, y: -42, x: 8, scale: 2.1 }}
                          transition={{ duration: 1.9, ease: 'easeOut' }}
                          className="h-4 w-4 rounded-full bg-pink-100/55 blur-[3px]"
                        />
                      )}
                    </AnimatePresence>
                  </div>
                ))}

                {/* Soft atmospheric golden light motes */}
                {!prefersReducedMotion &&
                  AMBIENT_DUST.map((mote) => (
                    <motion.span
                      key={mote.id}
                      style={{ left: mote.left, top: mote.top }}
                      animate={{
                        y: [0, -14, 0],
                        opacity: [0.15, 0.75, 0.15],
                      }}
                      transition={{
                        duration: mote.duration,
                        delay: mote.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_10px_rgba(253,230,138,0.9)]"
                    />
                  ))}

                {/* Desktop Framed Personal Portrait — Nestled Naturally in Right Floral Arrangement */}
                <div
                  style={{ left: '66.2%', top: '42.5%', width: '11.6%', perspective: '900px' }}
                  className="pointer-events-none absolute hidden sm:block"
                >
                  <PortraitFrame
                    tilt={portraitTilt}
                    prefersReducedMotion={prefersReducedMotion}
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Top Typography — Calm Dark Twilight Space Above the Cake */}
            <div className="relative z-20 flex max-w-3xl flex-col items-center px-5 pt-7 text-center sm:pt-10">
              <h1
                aria-label="HAPPY BIRTHDAY"
                className="font-handwritten inline-flex flex-wrap items-center justify-center text-4xl leading-none font-bold tracking-wide text-cream drop-shadow-[0_6px_22px_rgba(0,0,0,0.75)] sm:text-6xl"
              >
                {HEADING_LETTERS.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: prefersReducedMotion ? 0 : 0.25 + idx * 0.038,
                      duration: 0.4,
                      ease: 'easeOut',
                    }}
                    className={`inline-block ${char === ' ' ? 'w-2.5 sm:w-4' : ''}`}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </motion.span>
                ))}
                <motion.span
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.9, duration: 0.35 }}
                  className="ml-2 inline-flex items-center"
                >
                  <Heart className="h-7 w-7 fill-rose-400 text-rose-200 drop-shadow-[0_0_12px_rgba(251,113,133,0.85)] sm:h-9 sm:w-9" />
                </motion.span>
              </h1>

              <motion.p
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 1.05, duration: 0.55 }}
                className="font-serif-romantic mt-2 text-xl tracking-wide text-amber-200 italic drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)] sm:text-2xl"
              >
                Today is your special day! ✨
              </motion.p>
            </div>

            {/* Bottom Interactive Controls (+ Mobile Framed Portrait) */}
            <div className="relative z-20 flex flex-col items-center gap-4 px-4 pb-6 sm:gap-4 sm:pb-9">
              {/* Mobile Portrait — Cleanly Positioned Below the Cake Stage */}
              <div
                style={{ perspective: '900px' }}
                className="pointer-events-none block w-24 sm:hidden"
              >
                <PortraitFrame
                  tilt={portraitTilt}
                  prefersReducedMotion={prefersReducedMotion}
                  className="w-full"
                />
              </div>

              <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
              <motion.button
                type="button"
                disabled={candleState === 'blown'}
                whileHover={
                  prefersReducedMotion || candleState === 'blown'
                    ? undefined
                    : { y: -2, scale: 1.03 }
                }
                whileTap={
                  prefersReducedMotion || candleState === 'blown'
                    ? undefined
                    : { scale: 0.97 }
                }
                onClick={handleBlowCandles}
                className={`rounded-full border border-amber-200/55 bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 px-7 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(236,72,153,0.45)] transition sm:text-base ${
                  candleState === 'blown'
                    ? 'cursor-default opacity-65'
                    : 'cursor-pointer hover:shadow-[0_10px_28px_rgba(251,191,36,0.5)]'
                }`}
              >
                {candleState === 'blown' ? 'Wish Made ✨' : 'Blow the Candle 🎂'}
              </motion.button>

              <motion.button
                type="button"
                whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={handleEnterClick}
                className="cursor-pointer rounded-full border border-pink-200/45 bg-black/45 px-7 py-3 text-sm font-bold text-cream backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition hover:bg-white/18 sm:text-base"
              >
                Enter Your Birthday World ❤️
              </motion.button>
              </div>
            </div>

            <audio
              ref={audioRef}
              src={SITE_ASSETS.birthdayAudio}
              preload="auto"
              loop
              playsInline
              className="hidden"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
};
