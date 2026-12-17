import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import {
  CuteTeddyIllustration,
  FairyLightsGarland,
  RoseAccent,
} from '../components/RomanticDecorations';
import { GiftBoxIllustration } from '../components/GiftBoxIllustration';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_7_CONTENT, SITE_ASSETS } from '../data/content';

interface FallingPetal {
  id: number;
  left: string;
  delay: number;
  duration: number;
  rotate: number;
  rotateX: number;
  rotateY: number;
  scale: number;
}

const PETALS: FallingPetal[] = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${4 + ((i * 4.4) % 92)}%`,
  delay: (i % 6) * 0.16,
  duration: 3.1 + (i % 4) * 0.6,
  rotate: (i % 2 === 0 ? 1 : -1) * (140 + i * 20),
  rotateX: (i % 2 === 0 ? 1 : -1) * (240 + i * 25),
  rotateY: (i % 3 === 0 ? 1 : -1) * (180 + i * 30),
  scale: 0.72 + (i % 4) * 0.2,
}));

const AMBIENT_SPARKLES = [
  { id: 1, left: '10%', top: '22%', size: 12, delay: 0, duration: 3.4 },
  { id: 2, left: '86%', top: '20%', size: 14, delay: 0.7, duration: 3.8 },
  { id: 3, left: '18%', top: '62%', size: 10, delay: 1.2, duration: 3.2 },
  { id: 4, left: '82%', top: '58%', size: 11, delay: 0.4, duration: 4.0 },
  { id: 5, left: '30%', top: '16%', size: 9, delay: 1.5, duration: 3.6 },
  { id: 6, left: '70%', top: '18%', size: 10, delay: 0.9, duration: 3.5 },
];

const AMBIENT_HEARTS = [
  { id: 1, left: '8%', top: '38%', delay: 0.2, duration: 4.2 },
  { id: 2, left: '90%', top: '36%', delay: 1.1, duration: 4.6 },
  { id: 3, left: '24%', top: '28%', delay: 1.8, duration: 4.0 },
  { id: 4, left: '76%', top: '30%', delay: 0.6, duration: 4.4 },
];

const AMBIENT_PETALS = [
  { id: 1, left: '14%', top: '14%', delay: 0, duration: 7.5 },
  { id: 2, left: '84%', top: '12%', delay: 2.2, duration: 8.2 },
  { id: 3, left: '52%', top: '10%', delay: 4.0, duration: 7.8 },
];

const GOLDEN_BURST_PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const radius = 85 + (i % 3) * 35;
  return {
    id: i,
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius - 25,
    scale: 0.7 + (i % 3) * 0.35,
    delay: (i % 4) * 0.04,
  };
});

export const MakeAWish: React.FC = () => {
  const { candleBlown, markCandleBlown, goToPage } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [showPetalShower, setShowPetalShower] = useState(false);
  const [showGoldenBurst, setShowGoldenBurst] = useState(false);

  // Page 7-only audio state — plays automatically on Blow the Candle and stops on unmount
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const webAudioCtxRef = useRef<AudioContext | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    const el = audioRef.current;
    return () => {
      // Immediately stop and clean up audio when leaving Page 7
      if (el) {
        el.pause();
        el.currentTime = 0;
      }
      if (webAudioCtxRef.current) {
        webAudioCtxRef.current.close().catch(() => {});
        webAudioCtxRef.current = null;
      }
    };
  }, []);

  const playWebAudioFallback = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return false;

      if (webAudioCtxRef.current) {
        webAudioCtxRef.current.close().catch(() => {});
      }
      const ctx = new AudioCtx();
      webAudioCtxRef.current = ctx;

      const beat = 0.45;
      const notes: [number, number][] = [
        [261.63, 0.75], [261.63, 0.25], [293.66, 1.0], [261.63, 1.0], [349.23, 1.0], [329.63, 2.0],
        [261.63, 0.75], [261.63, 0.25], [293.66, 1.0], [261.63, 1.0], [392.0, 1.0], [349.23, 2.0],
        [261.63, 0.75], [261.63, 0.25], [523.25, 1.0], [440.0, 1.0], [349.23, 1.0], [329.63, 1.0], [293.66, 2.0],
        [466.16, 0.75], [466.16, 0.25], [440.0, 1.0], [349.23, 1.0], [392.0, 1.0], [349.23, 2.2],
      ];

      let time = ctx.currentTime + 0.05;
      for (const [freq, beats] of notes) {
        const dur = beats * beat;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.exponentialRampToValueAtTime(0.18, time + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.92);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(time);
        osc.stop(time + dur);
        time += dur;
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const startBirthdayAudio = useCallback(() => {
    setAudioError(null);
    const audio = audioRef.current;
    if (audio) {
      if (!audio.paused) return;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!playWebAudioFallback()) {
            setAudioError('Could not play birthday audio on this device.');
          }
        });
      }
      return;
    }
    if (!playWebAudioFallback()) {
      setAudioError('Could not play birthday audio on this device.');
    }
  }, [playWebAudioFallback]);

  const handleBlowCandle = () => {
    markCandleBlown();
    setShowPetalShower(true);
    setShowGoldenBurst(true);
    startBirthdayAudio();

    try {
      confetti({
        particleCount: 95,
        spread: 90,
        origin: { y: 0.2 },
        colors: ['#fb7185', '#ec4899', '#fde68a', '#e9d5ff', '#ffffff'],
      });
    } catch {
      // Ignore canvas-confetti errors in non-canvas test environments
    }

    window.setTimeout(() => {
      setShowGoldenBurst(false);
    }, 1800);

    window.setTimeout(() => {
      setShowPetalShower(false);
    }, 5000);
  };

  return (
    <section
      aria-label="Make a Wish"
      className="relative mx-auto flex w-full max-w-3xl flex-col items-center text-center"
    >
      {/* Top-down 3D Tumbling Rose Petal Shower (triggered only on candle click) */}
      <AnimatePresence>
        {showPetalShower && (
          <div
            style={{ perspective: '900px' }}
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
            aria-hidden="true"
          >
            {PETALS.map((petal) => (
              <motion.div
                key={petal.id}
                initial={{
                  y: '-8vh',
                  opacity: 0,
                  rotate: 0,
                  rotateX: 0,
                  rotateY: 0,
                  scale: petal.scale,
                }}
                animate={{
                  y: '108vh',
                  opacity: [0, 1, 1, 0],
                  rotate: petal.rotate,
                  rotateX: petal.rotateX,
                  rotateY: petal.rotateY,
                  x: [0, petal.id % 2 === 0 ? 32 : -32, 0],
                }}
                transition={{
                  duration: petal.duration,
                  delay: petal.delay,
                  ease: 'easeIn',
                }}
                style={{ left: petal.left, transformStyle: 'preserve-3d' }}
                className="absolute top-0 text-xl sm:text-2xl"
              >
                🌹
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Editorial Heading */}
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="relative mb-5"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-10 -inset-y-4 -z-10 rounded-full bg-amber-300/10 blur-2xl"
        />
        <h1 className="font-handwritten glow-pink-text text-5xl font-bold tracking-wide text-cream sm:text-6xl">
          {PAGE_7_CONTENT.heading}
        </h1>
        <p className="font-serif-romantic mt-1.5 text-xl tracking-wider text-amber-200 italic sm:text-2xl">
          {PAGE_7_CONTENT.subtitle}
        </p>
      </motion.div>

      {/* Luxury 3D Celebration Stage */}
      <div
        style={{ perspective: '1200px' }}
        className="glass-card relative flex w-full flex-col items-center overflow-hidden rounded-3xl px-4 pb-8 pt-3 sm:px-10"
      >
        {/* Top Fairy Lights Garland */}
        <FairyLightsGarland className="mb-1 h-9 w-full" />

        {/* Soft Golden Spotlight Behind Cake */}
        <motion.div
          aria-hidden="true"
          animate={
            prefersReducedMotion
              ? undefined
              : candleBlown
                ? { scale: [1, 1.12, 1.05], opacity: [0.65, 0.9, 0.75] }
                : { scale: [1, 1.06, 1], opacity: [0.55, 0.75, 0.55] }
          }
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background:
              'radial-gradient(circle, rgba(251,191,36,0.34) 0%, rgba(236,72,153,0.16) 45%, transparent 72%)',
          }}
          className="pointer-events-none absolute top-14 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-xl sm:h-88 sm:w-88"
        />

        {/* Ambient Floating Golden Sparkles & Hearts */}
        {!prefersReducedMotion && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {AMBIENT_SPARKLES.map((sp) => (
              <motion.div
                key={sp.id}
                style={{ left: sp.left, top: sp.top }}
                animate={{
                  y: [0, -10, 0],
                  opacity: [0.25, 0.85, 0.25],
                  scale: [0.85, 1.15, 0.85],
                }}
                transition={{
                  duration: sp.duration,
                  delay: sp.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute text-amber-200/80"
              >
                <Sparkles style={{ width: sp.size, height: sp.size }} />
              </motion.div>
            ))}

            {AMBIENT_HEARTS.map((ht) => (
              <motion.div
                key={ht.id}
                style={{ left: ht.left, top: ht.top }}
                animate={{
                  y: [0, -14, 0],
                  opacity: [0.2, 0.65, 0.2],
                }}
                transition={{
                  duration: ht.duration,
                  delay: ht.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute text-pink-300/70"
              >
                <Heart className="h-3.5 w-3.5 fill-pink-300/40" />
              </motion.div>
            ))}

            {AMBIENT_PETALS.map((pt) => (
              <motion.div
                key={pt.id}
                style={{ left: pt.left, top: pt.top }}
                animate={{
                  y: [0, 140, 220],
                  x: [0, pt.id % 2 === 0 ? 18 : -18, 0],
                  rotate: [0, 120, 220],
                  opacity: [0, 0.45, 0],
                }}
                transition={{
                  duration: pt.duration,
                  delay: pt.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute text-sm sm:text-base"
              >
                🌸
              </motion.div>
            ))}
          </div>
        )}

        {/* Layered 3D Stage: Teddy + Hero Cake on Pedestal + Gift & Roses */}
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="relative z-10 mt-2 flex w-full items-end justify-center gap-1 sm:gap-7"
        >
          {/* Left Side: Rose + Teddy Bear */}
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.04 }}
            className="relative flex flex-col items-center pb-3"
          >
            <RoseAccent className="mb-1 h-9 w-9 sm:h-11 sm:w-11" />
            <CuteTeddyIllustration className="h-18 w-18 sm:h-24 sm:w-24" />
            <div
              aria-hidden="true"
              className="mt-1 h-2.5 w-14 rounded-full bg-black/40 blur-sm sm:w-20"
            />
          </motion.div>

          {/* Center Hero: Photorealistic Cake on 3D Pedestal */}
          <Tilt3DCard maxTilt={5} className="relative flex flex-col items-center pt-7">
            <motion.div
              initial={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 0, y: 24, scale: 0.92, rotateX: 8 }
              }
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative flex flex-col items-center"
            >
              {/* Golden Particle Burst on Blow */}
              <AnimatePresence>
                {showGoldenBurst && !prefersReducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/3 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                  >
                    {GOLDEN_BURST_PARTICLES.map((p) => (
                      <motion.span
                        key={p.id}
                        initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                        animate={{
                          x: p.x,
                          y: p.y,
                          opacity: [1, 1, 0],
                          scale: [0.4, p.scale, 0.2],
                        }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: 1.25,
                          delay: p.delay,
                          ease: 'easeOut',
                        }}
                        className="absolute h-2.5 w-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.95)]"
                      />
                    ))}
                  </div>
                )}
              </AnimatePresence>

              {/* Cake + Candle */}
              <div className="relative inline-block w-52 sm:w-72">
                <AnimatePresence mode="wait">
                  {!candleBlown ? (
                    <motion.div
                      key="lit-flame"
                      initial={{ opacity: 0, scale: 0.6 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.2, y: -6 }}
                      transition={{ duration: 0.35 }}
                      style={{ left: '47.2%', top: '2.1%' }}
                      className="candle-flame absolute z-20 h-7 w-4 -translate-y-[92%] rounded-full bg-gradient-to-t from-amber-500 via-yellow-300 to-white shadow-[0_0_24px_rgba(251,191,36,0.98)]"
                      aria-label="Lit candle flame"
                    />
                  ) : (
                    <div
                      key="rising-smoke"
                      style={{ left: '47.2%', top: '2.1%' }}
                      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full"
                      aria-label="Candle smoke"
                    >
                      {[0, 1, 2].map((wisp) => (
                        <motion.div
                          key={wisp}
                          initial={{ opacity: 0.8, y: 0, x: 0, scale: 0.6 }}
                          animate={{
                            opacity: [0.75, 0.45, 0],
                            y: -36 - wisp * 14,
                            x: wisp % 2 === 0 ? 10 : -10,
                            scale: [0.6, 1.3, 1.8],
                          }}
                          transition={{
                            duration: 1.8 + wisp * 0.35,
                            delay: wisp * 0.2,
                            ease: 'easeOut',
                          }}
                          className="absolute bottom-0 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-pink-100/55 blur-[3px]"
                        />
                      ))}
                    </div>
                  )}
                </AnimatePresence>

                <img
                  src={SITE_ASSETS.birthdayCake}
                  alt="Pink and white birthday cake with candle"
                  className="relative z-10 block h-auto w-full select-none object-contain drop-shadow-[0_18px_28px_rgba(12,2,22,0.55)]"
                />
              </div>

              {/* 3D Luxury Cake Pedestal */}
              <div
                aria-hidden="true"
                className="relative -mt-3 flex flex-col items-center"
              >
                {/* Pedestal Platter Rim */}
                <div className="h-5 w-48 rounded-[50%] border border-amber-200/55 bg-gradient-to-b from-amber-100/45 via-pink-200/30 to-purple-900/50 shadow-[0_8px_24px_rgba(251,191,36,0.22),inset_0_2px_6px_rgba(255,255,255,0.45)] backdrop-blur-sm sm:h-6 sm:w-64" />
                {/* Pedestal Stem */}
                <div className="-mt-1 h-5 w-10 bg-gradient-to-r from-amber-200/35 via-amber-100/65 to-amber-200/35 shadow-inner sm:h-6 sm:w-12" />
                {/* Pedestal Base */}
                <div className="-mt-1 h-3.5 w-28 rounded-[50%] border border-amber-200/45 bg-gradient-to-b from-amber-100/40 to-purple-950/60 shadow-[0_10px_22px_rgba(0,0,0,0.55)] sm:w-36" />
              </div>
            </motion.div>
          </Tilt3DCard>

          {/* Right Side: Rose + Gift Box */}
          <motion.div
            whileHover={prefersReducedMotion ? undefined : { y: -4, scale: 1.04 }}
            className="relative flex flex-col items-center pb-3"
          >
            <RoseAccent className="mb-1 h-9 w-9 sm:h-11 sm:w-11" />
            <GiftBoxIllustration
              colorScheme="rose"
              size="sm"
              className="!h-18 !w-18 sm:!h-24 sm:!w-24"
            />
            <div
              aria-hidden="true"
              className="mt-1 h-2.5 w-14 rounded-full bg-black/40 blur-sm sm:w-20"
            />
          </motion.div>
        </div>

        {/* Wish Revealed Celebration Message */}
        <AnimatePresence>
          {candleBlown && (
            <motion.div
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 14, scale: 0.9, rotateX: 12 }
              }
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="mt-6 rounded-2xl border border-amber-200/35 bg-gradient-to-r from-pink-500/15 via-amber-300/15 to-rose-500/15 px-6 py-3 shadow-[0_0_28px_rgba(251,191,36,0.22)]"
            >
              <p className="font-handwritten glow-gold-text text-3xl font-bold text-amber-200 sm:text-4xl">
                {PAGE_7_CONTENT.wishMessage}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="relative z-10 mt-7 flex flex-col items-center gap-4 sm:flex-row">
          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.03 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            onClick={handleBlowCandle}
            className="cta-glow-btn cursor-pointer rounded-full px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_rgba(236,72,153,0.4)] sm:text-base"
          >
            {PAGE_7_CONTENT.blowButtonLabel}
          </motion.button>

          <motion.button
            type="button"
            whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
            onClick={() => goToPage(8)}
            className="cursor-pointer rounded-full border border-pink-200/45 bg-white/12 px-7 py-3.5 text-sm font-bold text-pink-50 backdrop-blur-sm transition hover:bg-white/22 sm:text-base"
          >
            {PAGE_7_CONTENT.revealButtonLabel}
          </motion.button>
        </div>

        {audioError && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-amber-200/30 bg-black/30 px-4 py-2 text-xs text-amber-100/90"
          >
            {audioError}
          </p>
        )}

        <audio
          ref={audioRef}
          src={SITE_ASSETS.birthdayAudio}
          preload="auto"
          loop
          playsInline
          className="hidden"
        />
      </div>
    </section>
  );
};
