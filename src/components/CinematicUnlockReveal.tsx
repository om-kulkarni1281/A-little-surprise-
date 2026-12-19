import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const RISING_BALLOONS = [
  { id: 1, left: '6%', size: 62, delay: 0.0, duration: 7.4, colorLight: '#ffe4e6', colorMid: '#fb7185', colorDark: '#9f1239' },
  { id: 2, left: '16%', size: 52, delay: 0.9, duration: 8.6, colorLight: '#fef3c7', colorMid: '#f59e0b', colorDark: '#92400e' },
  { id: 3, left: '28%', size: 68, delay: 0.4, duration: 7.8, colorLight: '#fce7f3', colorMid: '#f472b6', colorDark: '#9d174d' },
  { id: 4, left: '44%', size: 50, delay: 1.5, duration: 8.9, colorLight: '#f3e8ff', colorMid: '#c084fc', colorDark: '#6b21a8' },
  { id: 5, left: '60%', size: 60, delay: 0.6, duration: 7.6, colorLight: '#ffe4e6', colorMid: '#fb7185', colorDark: '#be123c' },
  { id: 6, left: '74%', size: 54, delay: 1.2, duration: 8.4, colorLight: '#fde68a', colorMid: '#eab308', colorDark: '#854d0e' },
  { id: 7, left: '84%', size: 66, delay: 0.2, duration: 7.2, colorLight: '#fbcfe8', colorMid: '#ec4899', colorDark: '#831843' },
  { id: 8, left: '93%', size: 50, delay: 1.7, duration: 8.3, colorLight: '#f3e8ff', colorMid: '#d8b4fe', colorDark: '#7e22ce' },
];

const FALLING_CONFETTI = [
  { id: 1, left: '10%', delay: 0.1, duration: 5.8, color: '#fde68a' },
  { id: 2, left: '24%', delay: 1.2, duration: 6.4, color: '#f9a8d4' },
  { id: 3, left: '38%', delay: 0.6, duration: 5.6, color: '#fef3c7' },
  { id: 4, left: '54%', delay: 1.8, duration: 6.2, color: '#fb7185' },
  { id: 5, left: '68%', delay: 0.3, duration: 5.9, color: '#fde68a' },
  { id: 6, left: '82%', delay: 1.4, duration: 6.5, color: '#e9d5ff' },
];

const FLOATING_HEARTS = [
  { id: 1, left: '14%', top: '26%', delay: 0.3, duration: 3.8 },
  { id: 2, left: '86%', top: '24%', delay: 1.0, duration: 4.2 },
  { id: 3, left: '22%', top: '72%', delay: 1.5, duration: 4.0 },
  { id: 4, left: '78%', top: '68%', delay: 0.7, duration: 4.4 },
];

export const CinematicUnlockReveal: React.FC<CinematicUnlockRevealProps> = ({
  onEnter,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [phase, setPhase] = useState<RevealPhase>('arrow');
  const [isExiting, setIsExiting] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const timersRef = useRef<number[]>([]);
  const popTriggeredRef = useRef(false);
  const celebrationTriggeredRef = useRef(false);

  const isCompactViewport = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 640;
  }, []);

  const visibleBalloons = useMemo(
    () => (isCompactViewport ? RISING_BALLOONS.slice(0, 5) : RISING_BALLOONS),
    [isCompactViewport]
  );

  const playBalloonPopSound = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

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
      // Ignore if Web Audio is unavailable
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

    const fallbackCelebrate = window.setTimeout(
      triggerCelebration,
      prefersReducedMotion ? 450 : 750
    );
    timersRef.current.push(fallbackCelebrate);
  }, [isCompactViewport, playBalloonPopSound, prefersReducedMotion, triggerCelebration]);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const fallbackPop = window.setTimeout(
      triggerBalloonPop,
      prefersReducedMotion ? 900 : 1800
    );
    timersRef.current.push(fallbackPop);

    return () => {
      document.body.style.overflow = prevOverflow;
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
      timersRef.current = [];
    };
  }, [prefersReducedMotion, triggerBalloonPop]);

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
      animate={{ opacity: isExiting ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.38 }}
      className="fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#14051f]"
    >
      {/* Shared Romantic Sunset Background */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url('${SITE_ASSETS.background}')` }}
        className={`pointer-events-none fixed inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ${
          phase === 'celebration' ? 'opacity-50 brightness-90' : 'opacity-20 brightness-50'
        }`}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(190,24,93,0.42),rgba(32,10,48,0.88)_64%,rgba(14,4,22,0.97))]"
      />

      {/* STEP 1 & 2 — Curved Glowing Arrow Flight & Pink Heart Balloon */}
      <AnimatePresence>
        {phase === 'arrow' && (
          <motion.div
            key="arrow-scene"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none relative h-full w-full"
          >
            {/* Floating Pink Heart Balloon */}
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

            {/* Curved Glowing Golden Arrow */}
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

      {/* STEP 2 — Heart Balloon Pop Burst + Flash */}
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

      {/* STEP 3 — Separate Full-Screen Birthday Message Reveal (NO Cake Page) */}
      <AnimatePresence>
        {phase === 'celebration' && (
          <motion.div
            key="birthday-message-reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65 }}
            className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center"
          >
            {/* Colourful 3D Balloons Floating Upward */}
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
                      rotate: [0, b.id % 2 === 0 ? 5 : -5, 0],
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
                      height={Math.round(b.size * 1.48)}
                      viewBox="0 0 64 96"
                      className="drop-shadow-[0_12px_22px_rgba(0,0,0,0.42)]"
                    >
                      <defs>
                        <radialGradient id={`reveal-balloon-${b.id}`} cx="32%" cy="26%" r="72%">
                          <stop offset="0%" stopColor={b.colorLight} stopOpacity="0.95" />
                          <stop offset="40%" stopColor={b.colorMid} />
                          <stop offset="100%" stopColor={b.colorDark} />
                        </radialGradient>
                      </defs>
                      <path
                        d="M32 62 Q24 78 36 94"
                        fill="none"
                        stroke="rgba(253,230,138,0.62)"
                        strokeWidth="1.5"
                      />
                      <ellipse cx="32" cy="31" rx="24" ry="28" fill={`url(#reveal-balloon-${b.id})`} />
                      <path d="M27 58 L37 58 L32 64 Z" fill={b.colorDark} />
                      <ellipse
                        cx="22"
                        cy="20"
                        rx="5"
                        ry="10"
                        transform="rotate(-24 22 20)"
                        fill="rgba(255,255,255,0.44)"
                      />
                    </svg>
                  </motion.div>
                ))}

                {FALLING_CONFETTI.map((c) => (
                  <motion.span
                    key={c.id}
                    style={{ left: c.left, top: '-18px', backgroundColor: c.color }}
                    animate={{
                      y: ['0vh', '108vh'],
                      x: [0, c.id % 2 === 0 ? 20 : -20, 0],
                      rotate: [0, 360],
                      opacity: [0, 0.85, 0.8, 0],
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

                {FLOATING_HEARTS.map((ht) => (
                  <motion.div
                    key={ht.id}
                    style={{ left: ht.left, top: ht.top }}
                    animate={{
                      y: [0, -14, 0],
                      opacity: [0.25, 0.78, 0.25],
                      scale: [0.9, 1.15, 0.9],
                    }}
                    transition={{
                      duration: ht.duration,
                      delay: ht.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute text-pink-300"
                  >
                    <Heart className="h-5 w-5 fill-pink-300/45" />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Editorial Two-Column Reveal: Left 60% Message, Right 40% Seamless Portrait */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 210, damping: 22 }}
              onPointerMove={(e) => {
                if (prefersReducedMotion) return;
                const nx = e.clientX / window.innerWidth - 0.5;
                const ny = e.clientY / window.innerHeight - 0.5;
                setParallax({ x: nx * 12, y: ny * 8 });
              }}
              className="relative z-10 mx-auto grid max-h-dvh w-full max-w-6xl grid-cols-1 items-center gap-5 overflow-y-auto px-5 py-5 text-center lg:h-dvh lg:grid-cols-[3fr_2fr] lg:gap-x-10 lg:gap-y-4 lg:overflow-hidden lg:px-10 lg:py-4 lg:text-left"
            >
              {/* LEFT (60%) — Birthday Heading & Message */}
              <div className="order-1 flex flex-col items-center lg:col-start-1 lg:row-start-1 lg:items-start lg:self-end">
                {/* Soft Beating Heart */}
                <motion.div
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scale: [1, 1.15, 1, 1.09, 1] }
                  }
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-pink-200/40 bg-pink-500/20 shadow-[0_0_32px_rgba(236,72,153,0.55)] backdrop-blur-sm sm:h-16 sm:w-16"
                >
                  <Heart className="h-7 w-7 fill-rose-400 text-rose-100 sm:h-8 sm:w-8" />
                </motion.div>

                <h1
                  aria-label="HAPPY BIRTHDAY"
                  className="font-handwritten glow-pink-text inline-flex max-w-full flex-nowrap items-center justify-center whitespace-nowrap text-[clamp(1.7rem,4.1vw,4rem)] leading-tight font-bold tracking-wide text-cream drop-shadow-[0_10px_28px_rgba(236,72,153,0.5)] lg:justify-start"
                >
                  {HEADING_LETTERS.map((char, idx) => (
                    <motion.span
                      key={`${char}-${idx}`}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: prefersReducedMotion ? 0 : 0.15 + idx * 0.04,
                        duration: 0.4,
                        ease: 'easeOut',
                      }}
                      className={`inline-block shrink-0 ${char === ' ' ? 'w-2 sm:w-3' : ''}`}
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </motion.span>
                  ))}
                  <motion.span
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.4 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: prefersReducedMotion ? 0 : 0.8, type: 'spring' }}
                    className="ml-1.5 inline-flex shrink-0 items-center sm:ml-2.5"
                  >
                    <Heart className="h-[0.76em] w-[0.76em] fill-rose-400 text-rose-200" />
                  </motion.span>
                </h1>

                <motion.p
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.9, duration: 0.6 }}
                  className="font-serif-romantic glow-gold-text mt-3 max-w-xl text-lg leading-relaxed text-amber-100 italic sm:text-2xl lg:text-[28px]"
                >
                  Today is your special day! You deserve all the happiness, love and beautiful moments in the world. ❤️
                </motion.p>
              </div>

              {/* RIGHT (40%) — Seamless Portrait Blended Directly Into Background */}
              <motion.div
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 26, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  y: prefersReducedMotion ? 0 : parallax.y * 0.45,
                  x: prefersReducedMotion ? 0 : parallax.x * 0.45,
                  scale: 1,
                }}
                transition={{
                  opacity: { delay: 0.35, duration: 0.9, ease: 'easeOut' },
                  scale: { delay: 0.35, duration: 0.9, ease: 'easeOut' },
                  x: { duration: 0.35, ease: 'easeOut' },
                  y: { duration: 0.35, ease: 'easeOut' },
                }}
                className="order-2 relative mx-auto flex w-full max-w-[235px] items-center justify-center sm:max-w-[280px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:max-w-[350px]"
              >
                {/* Soft ambient warm pink/golden glow matching background */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(circle,rgba(244,114,182,0.28),rgba(251,191,36,0.14)_45%,transparent_72%)] blur-2xl"
                />

                <img
                  src={SITE_ASSETS.birthdayPortrait}
                  alt="Birthday portrait"
                  draggable={false}
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 76% 80% at 50% 42%, black 52%, transparent 100%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 76% 80% at 50% 42%, black 52%, transparent 100%)',
                  }}
                  className="block max-h-[42dvh] w-full select-none object-cover object-[center_18%] lg:max-h-[68dvh]"
                />
              </motion.div>

              {/* Single Responsive CTA — Below Portrait on Mobile, Below Message on Desktop */}
              <div className="order-3 flex justify-center lg:col-start-1 lg:row-start-2 lg:justify-start lg:self-start">
                <motion.button
                  type="button"
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    delay: prefersReducedMotion ? 0 : 1.2,
                    type: 'spring',
                    stiffness: 230,
                    damping: 18,
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -3, scale: 1.04 }}
                  whileTap={prefersReducedMotion ? undefined : { y: 1, scale: 0.97 }}
                  onClick={handleEnterClick}
                  className="cta-glow-btn mt-1 cursor-pointer rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_12px_36px_rgba(236,72,153,0.5)] sm:px-9 sm:py-4 sm:text-base lg:mt-4 lg:text-lg"
                >
                  ENTER YOUR BIRTHDAY WORLD ❤️
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>,
    document.body
  );
};
