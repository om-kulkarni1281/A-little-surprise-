import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, Heart, Lock, Unlock } from 'lucide-react';
import { CinematicUnlockReveal } from './CinematicUnlockReveal';
import { Tilt3DCard } from './Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { SECRET_ENTRANCE_CONTENT } from '../data/content';

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', '⌫'];

export const SecretEntrance: React.FC = () => {
  const { verifyPasscode, unlockEntrance } = useJourney();
  const [digits, setDigits] = useState('');
  const [errorShake, setErrorShake] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const clearPendingTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimeout();
  }, [clearPendingTimeout]);

  const handleDigit = useCallback(
    (key: string) => {
      if (unlocked) return;

      if (key === 'Clear') {
        clearPendingTimeout();
        setDigits('');
        setErrorShake(false);
        return;
      }

      if (key === '⌫') {
        clearPendingTimeout();
        setDigits((prev) => prev.slice(0, -1));
        setErrorShake(false);
        return;
      }

      if (errorShake) return;
      if (digits.length >= 4) return;
      const next = digits + key;
      setDigits(next);

      if (next.length === 4) {
        if (verifyPasscode(next)) {
          setUnlocked(true);
          clearPendingTimeout();
          timeoutRef.current = window.setTimeout(() => {
            setShowReveal(true);
          }, 420);
        } else {
          setErrorShake(true);
          clearPendingTimeout();
          timeoutRef.current = window.setTimeout(() => {
            setDigits('');
            setErrorShake(false);
          }, 650);
        }
      }
    },
    [digits, unlocked, errorShake, verifyPasscode, clearPendingTimeout]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleDigit('⌫');
      } else if (e.key === 'Escape') {
        handleDigit('Clear');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit]);

  return (
    <section
      aria-label="Secret Entrance"
      className="mx-auto flex w-full max-w-md flex-col items-center text-center"
    >
      <Tilt3DCard maxTilt={5} className="w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, rotateX: 10 }}
          animate={
            unlocked
              ? { opacity: 0, scale: 0.9, rotateX: -6 }
              : { opacity: 1, scale: 1, rotateX: 0 }
          }
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{ transformStyle: 'preserve-3d' }}
          className="glass-card relative flex w-full flex-col items-center rounded-3xl px-6 py-8 sm:px-8"
        >
          <span className="mb-3 border-b border-amber-200/35 pb-1 text-[10px] font-semibold tracking-[0.28em] text-amber-200/90 uppercase">
            {SECRET_ENTRANCE_CONTENT.eyebrow}
          </span>

          <motion.div
            animate={unlocked ? { scale: [1, 1.25, 1.1] } : undefined}
            style={{ transform: 'translateZ(20px)' }}
            className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-pink-200/40 bg-pink-500/20 text-amber-200 shadow-[0_0_20px_rgba(236,72,153,0.4)]"
          >
            {unlocked ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </motion.div>

          <h1 className="font-handwritten glow-pink-text text-3xl font-bold text-cream sm:text-4xl">
            {SECRET_ENTRANCE_CONTENT.title}
          </h1>
          <p className="mt-1.5 text-xs text-pink-100/85 sm:text-sm">
            {SECRET_ENTRANCE_CONTENT.subtitle}
          </p>

          {/* 4-Dot Passcode Indicator */}
          <motion.div
            animate={errorShake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="my-6 flex items-center gap-3.5"
            aria-label={`Entered ${digits.length} of 4 digits`}
          >
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < digits.length;
              return (
                <div
                  key={idx}
                  className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${
                    unlocked
                      ? 'border-amber-200 bg-rose-500/60 shadow-[0_0_16px_rgba(251,191,36,0.75)]'
                      : filled
                        ? 'border-pink-300 bg-pink-500/40 shadow-[0_0_12px_rgba(236,72,153,0.65)]'
                        : 'border-pink-200/30 bg-white/5'
                  }`}
                >
                  {filled && (
                    <Heart className="h-4 w-4 fill-pink-100 text-pink-100" />
                  )}
                </div>
              );
            })}
          </motion.div>

          {errorShake && (
            <p className="mb-3 text-xs font-medium text-rose-200">
              {SECRET_ENTRANCE_CONTENT.wrongCodeMessage}
            </p>
          )}

          {/* 3D Tactile Glass Keypad */}
          <div className="grid w-full max-w-[260px] grid-cols-3 gap-2.5">
            {KEYPAD_KEYS.map((key) => {
              const isAction = key === 'Clear' || key === '⌫';
              return (
                <motion.button
                  key={key}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleDigit(key)}
                  aria-label={
                    key === '⌫'
                      ? 'Backspace'
                      : key === 'Clear'
                        ? 'Clear passcode'
                        : `Digit ${key}`
                  }
                  className={`flex h-12 cursor-pointer items-center justify-center rounded-2xl border border-pink-200/25 font-semibold transition focus-visible:outline-2 focus-visible:outline-pink-300 ${
                    isAction
                      ? 'bg-white/5 text-xs text-pink-200/85 hover:bg-white/15'
                      : 'bg-white/12 text-lg text-cream shadow-[0_4px_0_rgba(18,5,28,0.45)] hover:bg-pink-500/25'
                  }`}
                >
                  {key === '⌫' ? <Delete className="h-4 w-4" /> : key}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </Tilt3DCard>

      {showReveal && <CinematicUnlockReveal onEnter={unlockEntrance} />}
    </section>
  );
};
