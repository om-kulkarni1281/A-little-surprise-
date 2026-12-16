import React, { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '../components/Modal';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_2_CONTENT } from '../data/content';

export const CuteQuestion: React.FC = () => {
  const { goToPage } = useJourney();
  const [showPopup, setShowPopup] = useState(false);
  const [noOffset, setNoOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dodgeCount, setDodgeCount] = useState(0);
  const playgroundRef = useRef<HTMLDivElement | null>(null);
  const noButtonRef = useRef<HTMLButtonElement | null>(null);

  const dodgeNoButton = useCallback(() => {
    const container = playgroundRef.current;
    const btn = noButtonRef.current;
    if (!container || !btn) {
      // Safe fallback offset if refs aren't measured
      setNoOffset((prev) => ({
        x: prev.x > 0 ? -70 : 70,
        y: prev.y > 0 ? -45 : 45,
      }));
      setDodgeCount((c) => c + 1);
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    // Keep the dodging button strictly within the playground bounds
    const maxX = Math.max(40, (containerRect.width - btnRect.width) / 2 - 12);
    const maxY = Math.max(28, (containerRect.height - btnRect.height) / 2 - 8);

    // Pick a new position meaningfully away from the current offset
    let nextX = (Math.random() * 2 - 1) * maxX;
    let nextY = (Math.random() * 2 - 1) * maxY;

    if (Math.abs(nextX - noOffset.x) < 40) {
      nextX = noOffset.x >= 0 ? -maxX * 0.75 : maxX * 0.75;
    }
    if (Math.abs(nextY - noOffset.y) < 24) {
      nextY = noOffset.y >= 0 ? -maxY * 0.75 : maxY * 0.75;
    }

    setNoOffset({ x: Math.round(nextX), y: Math.round(nextY) });
    setDodgeCount((c) => c + 1);
  }, [noOffset]);

  const handleYesClick = () => {
    setShowPopup(true);
  };

  return (
    <section
      aria-label="The Cute Question"
      className="mx-auto flex w-full max-w-xl flex-col items-center"
    >
      <Tilt3DCard maxTilt={4} className="w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, rotateX: 8 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0 }}
          transition={{ duration: 0.55 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="glass-card relative w-full rounded-3xl px-6 py-8 text-center sm:px-10 sm:py-10"
        >
          {/* Cute Teddy & Heart Decorative Illustration */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transform: 'translateZ(22px)' }}
            className="mb-3 flex items-center justify-center gap-2 text-4xl sm:text-5xl"
            aria-hidden="true"
          >
            <span>🧸</span>
            <span className="text-3xl sm:text-4xl">💝</span>
          </motion.div>

        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_2_CONTENT.heading}
        </h1>
        <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
          {PAGE_2_CONTENT.subtitle}
        </p>

        {/* Interactive Button Playground */}
        <div
          ref={playgroundRef}
          className="relative mt-8 flex min-h-[156px] w-full flex-col items-center justify-center gap-5 sm:min-h-[170px] sm:flex-row sm:gap-10"
        >
          {/* YES Button — always stationary & easy to tap */}
          <button
            type="button"
            onClick={handleYesClick}
            className="cta-glow-btn z-20 min-w-[140px] cursor-pointer rounded-full px-8 py-3.5 text-base font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            {PAGE_2_CONTENT.yesLabel}
          </button>

          {/* NO Button — dodges pointer & touch safely */}
          <motion.button
            ref={noButtonRef}
            type="button"
            aria-label="No (playful dodging button)"
            animate={{ x: noOffset.x, y: noOffset.y }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onMouseEnter={dodgeNoButton}
            onTouchStart={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            onClick={(e) => {
              e.preventDefault();
              dodgeNoButton();
            }}
            className="z-10 min-w-[120px] cursor-pointer rounded-full border border-pink-200/35 bg-white/10 px-6 py-3 text-sm font-semibold text-pink-100 backdrop-blur-sm select-none hover:bg-white/15"
          >
            {PAGE_2_CONTENT.noLabel}
          </motion.button>
        </div>

        {dodgeCount > 0 && (
          <p className="mt-2 text-xs text-pink-200/80 italic">
            Nice try! That button is a little shy 🤭
          </p>
        )}
        </motion.div>
      </Tilt3DCard>

      {/* Celebration Popup */}
      <Modal isOpen={showPopup} onClose={() => setShowPopup(false)}>
        <div className="flex flex-col items-center py-2 text-center">
          <motion.div
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 0.9, repeat: Infinity }}
            className="mb-3 text-5xl"
            aria-hidden="true"
          >
            💗
          </motion.div>
          <p className="font-serif-romantic text-2xl font-semibold text-cream sm:text-3xl">
            {PAGE_2_CONTENT.popupMessage}
          </p>
          <button
            type="button"
            onClick={() => {
              setShowPopup(false);
              goToPage(3);
            }}
            className="cta-glow-btn mt-6 cursor-pointer rounded-full px-8 py-3 text-sm font-bold tracking-wide text-white sm:text-base"
          >
            {PAGE_2_CONTENT.continueLabel}
          </button>
        </div>
      </Modal>
    </section>
  );
};
