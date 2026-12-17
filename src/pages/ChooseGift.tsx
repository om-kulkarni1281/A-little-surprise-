import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { GiftBoxIllustration } from '../components/GiftBoxIllustration';
import { Modal } from '../components/Modal';
import { ScratchCard } from '../components/ScratchCard';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { GiftItem, PAGE_3_CONTENT } from '../data/content';

export const ChooseGift: React.FC = () => {
  const { openedGiftIds, markGiftOpened, goToPage } = useJourney();
  const [animatingGiftId, setAnimatingGiftId] = useState<string | null>(null);
  const [activeGift, setActiveGift] = useState<GiftItem | null>(null);
  const isLockedRef = useRef(false);

  const handleGiftClick = (gift: GiftItem) => {
    if (isLockedRef.current || activeGift) return;
    isLockedRef.current = true;
    setAnimatingGiftId(gift.id);
    markGiftOpened(gift.id);

    window.setTimeout(() => {
      setActiveGift(gift);
      setAnimatingGiftId(null);
      isLockedRef.current = false;
    }, 520);
  };

  return (
    <section
      aria-label="Pick a Gift"
      className="mx-auto flex w-full max-w-4xl flex-col items-center text-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_3_CONTENT.heading}
        </h1>
        <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
          {PAGE_3_CONTENT.subtitle}
        </p>
      </motion.div>

      {/* Three Gift Boxes */}
      <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-8">
        {PAGE_3_CONTENT.gifts.map((gift, idx) => {
          const isOpened = openedGiftIds.includes(gift.id);
          const isOpening = animatingGiftId === gift.id;

          return (
            <Tilt3DCard key={gift.id} maxTilt={7}>
              <motion.button
                type="button"
                onClick={() => handleGiftClick(gift)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.97 }}
                aria-label={`Open gift: ${gift.label}`}
                className="glass-card group relative flex h-full w-full cursor-pointer flex-col items-center rounded-3xl p-6 transition focus-visible:outline-2 focus-visible:outline-pink-300"
              >
                {isOpened && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Opened
                  </span>
                )}

                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 2.6 + idx * 0.35,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ transform: 'translateZ(24px)' }}
                >
                  <GiftBoxIllustration
                    colorScheme={gift.colorScheme}
                    isOpen={isOpening || isOpened}
                    size="sm"
                  />
                </motion.div>

                <span className="mt-3 text-base font-semibold text-pink-100 group-hover:text-amber-200">
                  {gift.label} {gift.emoji}
                </span>
                <span className="mt-1 text-xs text-pink-200/75">
                  {isOpened ? 'Tap to read again' : 'Tap to unwrap'}
                </span>
              </motion.button>
            </Tilt3DCard>
          );
        })}
      </div>

      {/* Clearly visible Continue button */}
      <div className="mt-10 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => goToPage(4)}
          className="cta-glow-btn cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
        >
          {PAGE_3_CONTENT.continueLabel}
        </button>
        <span className="text-xs text-pink-200/80">
          {openedGiftIds.length} of {PAGE_3_CONTENT.gifts.length} surprises unwrapped
        </span>
      </div>

      {/* Gift Surprise Popup */}
      <Modal
        isOpen={Boolean(activeGift)}
        onClose={() => setActiveGift(null)}
        title={activeGift ? `${activeGift.emoji} ${activeGift.title}` : undefined}
      >
        {activeGift && (
          <div className="flex flex-col items-center text-center">
            <ScratchCard resetKey={activeGift.id}>
              <p className="font-serif-romantic text-xl leading-relaxed text-pink-50/95">
                {activeGift.message}
              </p>
            </ScratchCard>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setActiveGift(null)}
                className="cursor-pointer rounded-full border border-pink-200/35 bg-white/10 px-5 py-2.5 text-sm font-semibold text-pink-100 transition hover:bg-white/20"
              >
                Pick Another Gift
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveGift(null);
                  goToPage(4);
                }}
                className="cta-glow-btn cursor-pointer rounded-full px-6 py-2.5 text-sm font-bold text-white"
              >
                {PAGE_3_CONTENT.continueLabel}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
