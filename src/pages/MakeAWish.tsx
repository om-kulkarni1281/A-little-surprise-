import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion } from 'framer-motion';
import { MusicControl } from '../components/MusicControl';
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
}

const PETALS: FallingPetal[] = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 5.2) % 90)}%`,
  delay: (i % 6) * 0.18,
  duration: 3.2 + (i % 4) * 0.65,
  rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 18),
}));

export const MakeAWish: React.FC = () => {
  const { candleBlown, markCandleBlown, goToPage } = useJourney();
  const [showPetalShower, setShowPetalShower] = useState(false);

  // Page 7-only audio state — never autoplays on mount and stops immediately on unmount
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioMissing, setAudioMissing] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    const audio = new Audio(SITE_ASSETS.birthdayAudio);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.7;

    const handlePlay = () => {
      setIsPlayingAudio(true);
      setAudioError(null);
      setAudioMissing(false);
    };
    const handlePause = () => setIsPlayingAudio(false);
    const handleEnded = () => setIsPlayingAudio(false);
    const handleError = () => {
      setAudioMissing(true);
      setIsPlayingAudio(false);
      setAudioError(
        `Birthday audio could not be loaded (${SITE_ASSETS.birthdayAudio}).`
      );
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audioRef.current = audio;

    return () => {
      // Immediately stop and clean up audio when leaving Page 7
      audio.pause();
      audio.currentTime = 0;
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audioRef.current = null;
    };
  }, []);

  const startBirthdayAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioMissing) return;
    audio.muted = isMuted;
    // Prevent duplicate/overlapping playback
    if (!audio.paused) return;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError') {
          setAudioError('Tap Play below to start the birthday song.');
        } else {
          setAudioMissing(true);
          setAudioError(
            `Birthday audio could not be played (${SITE_ASSETS.birthdayAudio}).`
          );
        }
        setIsPlayingAudio(false);
      });
    }
  }, [audioMissing, isMuted]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audioMissing) return;
    if (!audio.paused) {
      audio.pause();
    } else {
      audio.muted = isMuted;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setAudioError('Could not play the birthday song.');
        });
      }
    }
  }, [audioMissing, isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) {
        audioRef.current.muted = next;
      }
      return next;
    });
  }, []);

  const handleBlowCandle = () => {
    markCandleBlown();
    setShowPetalShower(true);
    startBirthdayAudio();

    try {
      confetti({
        particleCount: 85,
        spread: 85,
        origin: { y: 0.15 },
        colors: ['#fb7185', '#ec4899', '#fde68a', '#e9d5ff', '#ffffff'],
      });
    } catch {
      // Ignore canvas-confetti errors in non-canvas test environments
    }

    window.setTimeout(() => {
      setShowPetalShower(false);
    }, 5000);
  };

  return (
    <section
      aria-label="Make a Wish"
      className="relative mx-auto flex w-full max-w-2xl flex-col items-center text-center"
    >
      {/* Top-down Rose Petal Shower (triggered only on candle click) */}
      <AnimatePresence>
        {showPetalShower && (
          <div
            className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
            aria-hidden="true"
          >
            {PETALS.map((petal) => (
              <motion.div
                key={petal.id}
                initial={{ y: '-8vh', opacity: 0, rotate: 0 }}
                animate={{
                  y: '108vh',
                  opacity: [0, 1, 1, 0],
                  rotate: petal.rotate,
                  x: [0, petal.id % 2 === 0 ? 28 : -28, 0],
                }}
                transition={{
                  duration: petal.duration,
                  delay: petal.delay,
                  ease: 'easeIn',
                }}
                style={{ left: petal.left }}
                className="absolute top-0 text-xl sm:text-2xl"
              >
                🌹
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <div className="mb-4">
        <h1 className="font-handwritten glow-pink-text text-5xl font-bold text-cream sm:text-6xl">
          {PAGE_7_CONTENT.heading}
        </h1>
        <p className="font-serif-romantic mt-1 text-xl text-amber-200 italic sm:text-2xl">
          {PAGE_7_CONTENT.subtitle}
        </p>
      </div>

      {/* Celebration Stage */}
      <div className="glass-card relative flex w-full flex-col items-center overflow-hidden rounded-3xl px-6 pb-8 pt-3 sm:px-10">
        {/* Top Fairy Lights */}
        <FairyLightsGarland className="mb-1 h-8 w-full" />

        {/* Page 7 Audio Controls */}
        <div className="mb-3 flex w-full justify-end">
          <MusicControl
            isPlaying={isPlayingAudio}
            isMuted={isMuted}
            audioMissing={audioMissing}
            audioError={audioError}
            onTogglePlayPause={togglePlayPause}
            onToggleMute={toggleMute}
          />
        </div>

        {/* Decorative Surroundings + Cake */}
        <div className="relative flex w-full items-end justify-center gap-2 sm:gap-5">
          <div className="flex flex-col items-center">
            <RoseAccent className="h-9 w-9 sm:h-11 sm:w-11" />
            <CuteTeddyIllustration className="h-16 w-16 sm:h-20 sm:w-20" />
          </div>

          {/* Photorealistic Birthday Cake with Interactive Candle Flame */}
          <Tilt3DCard maxTilt={5} className="relative flex flex-col items-center pt-7">
            <div className="relative inline-block w-48 sm:w-60">
              {!candleBlown ? (
                <div
                  style={{ left: '47.2%', top: '2.1%' }}
                  className="candle-flame absolute -translate-y-[92%] h-7 w-4 rounded-full bg-gradient-to-t from-amber-500 via-yellow-300 to-white shadow-[0_0_20px_rgba(251,191,36,0.95)]"
                  aria-label="Lit candle flame"
                />
              ) : (
                <div
                  style={{ left: '47.2%', top: '2.1%' }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-full"
                >
                  <span className="smoke-wisp inline-block text-lg text-pink-100/80">
                    💨
                  </span>
                </div>
              )}
              <img
                src={SITE_ASSETS.birthdayCake}
                alt="Pink and white birthday cake with candle"
                className="relative z-10 block h-auto w-full select-none object-contain drop-shadow-[0_18px_32px_rgba(10,2,18,0.55)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-1/2 h-5 w-4/5 -translate-x-1/2 rounded-full bg-amber-200/20 blur-md"
              />
            </div>
          </Tilt3DCard>

          <div className="flex flex-col items-center">
            <RoseAccent className="h-9 w-9 sm:h-11 sm:w-11" />
            <GiftBoxIllustration colorScheme="rose" size="sm" className="!h-16 !w-16 sm:!h-20 sm:!w-20" />
          </div>
        </div>

        {/* Wish Revealed Message */}
        <AnimatePresence>
          {candleBlown && (
            <motion.p
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="font-handwritten glow-gold-text mt-6 text-3xl font-bold text-amber-200 sm:text-4xl"
            >
              {PAGE_7_CONTENT.wishMessage}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={handleBlowCandle}
            className="cta-glow-btn cursor-pointer rounded-full px-7 py-3.5 text-sm font-bold text-white sm:text-base"
          >
            {PAGE_7_CONTENT.blowButtonLabel}
          </button>

          <button
            type="button"
            onClick={() => goToPage(8)}
            className="cursor-pointer rounded-full border border-pink-200/45 bg-white/12 px-7 py-3.5 text-sm font-bold text-pink-50 transition hover:bg-white/22 sm:text-base"
          >
            {PAGE_7_CONTENT.revealButtonLabel}
          </button>
        </div>

        {audioError && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-amber-200/30 bg-black/30 px-4 py-2 text-xs text-amber-100/90"
          >
            {audioError}
          </p>
        )}
      </div>
    </section>
  );
};
