import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { GiftBoxIllustration } from '../components/GiftBoxIllustration';
import { Modal } from '../components/Modal';
import { Tilt3DCard } from '../components/Tilt3DCard';
import {
  CuteTeddyIllustration,
  FairyLightsGarland,
  RoseAccent,
} from '../components/RomanticDecorations';
import { useJourney } from '../context/JourneyContext';
import { PAGE_8_CONTENT } from '../data/content';

type RevealStep = 0 | 1 | 2 | 3;

export const FinalSurprise: React.FC = () => {
  const { resetJourney, goToPage } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [boxOpened, setBoxOpened] = useState(false);
  const [revealStep, setRevealStep] = useState<RevealStep>(0);
  const [activePhotoSrc, setActivePhotoSrc] = useState<{
    src: string;
    caption: string;
  } | null>(null);

  const floatingPhotos = PAGE_8_CONTENT.floatingPhotos;

  const handleOpenSurprise = () => {
    setBoxOpened(true);
    window.setTimeout(() => {
      setRevealStep(1);
    }, 650);
  };

  return (
    <section
      aria-label="Final Birthday Surprise"
      className="mx-auto flex w-full max-w-4xl flex-col items-center text-center"
    >
      {revealStep < 3 ? (
        <>
          <div className="mb-6">
            <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
              {PAGE_8_CONTENT.heading}
            </h1>
            <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
              {PAGE_8_CONTENT.subtitle}
            </p>
          </div>

          {/* Centralized Interactive 3D Gift Stage */}
          <Tilt3DCard maxTilt={5} className="w-full max-w-3xl">
            <div className="glass-card relative flex w-full flex-col items-center overflow-hidden rounded-3xl px-5 pb-9 pt-3 sm:px-8">
              <FairyLightsGarland className="mb-3 h-8 w-full" />

              <div className="grid w-full grid-cols-1 items-center gap-6 sm:grid-cols-[108px_1fr_108px] sm:gap-4 md:grid-cols-[124px_1fr_124px]">
                {/* Left Column Polaroids (Desktop/Tablet) */}
                <div
                  className="pointer-events-none hidden flex-col items-center gap-7 sm:flex"
                  aria-hidden="true"
                >
                  {floatingPhotos.slice(0, 2).map((photo, idx) => (
                    <motion.div
                      key={photo.id}
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { y: [0, -6, 0] }
                      }
                      transition={{
                        duration: 3.6 + idx * 0.4,
                        delay: idx * 0.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      style={{ rotate: idx === 0 ? '-6deg' : '5deg' }}
                      className="relative w-20 rounded-md border border-pink-100/80 bg-[#fffdf9] p-1.5 pb-3.5 shadow-[0_14px_28px_rgba(10,2,18,0.52)] md:w-[88px]"
                    >
                      <span className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-rose-400/90 shadow-sm" />
                      <img
                        src={photo.src}
                        alt=""
                        className="aspect-[5/6] w-full rounded-[3px] object-cover"
                      />
                    </motion.div>
                  ))}
                </div>

                {/* Center Stage: Teddy, Roses, Gift Box, CTA (unchanged) */}
                <div className="flex flex-col items-center">
                  <div className="mb-2 flex items-center gap-4" aria-hidden="true">
                    <RoseAccent className="h-10 w-10 sm:h-12 sm:w-12" />
                    <CuteTeddyIllustration className="h-16 w-16 sm:h-20 sm:w-20" />
                    <RoseAccent className="h-10 w-10 sm:h-12 sm:w-12" />
                  </div>

                  <motion.button
                    type="button"
                    onClick={handleOpenSurprise}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                    aria-label="Open your final birthday surprise"
                    className="cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
                  >
                    <GiftBoxIllustration
                      colorScheme="gold"
                      isOpen={boxOpened}
                      size="lg"
                      showTag
                    />
                  </motion.button>

                  <button
                    type="button"
                    onClick={handleOpenSurprise}
                    className="cta-glow-btn mt-6 cursor-pointer rounded-full px-8 py-4 text-sm font-bold tracking-wider text-white uppercase sm:text-base"
                  >
                    {PAGE_8_CONTENT.ctaLabel}
                  </button>
                </div>

                {/* Right Column Polaroids (Desktop/Tablet) */}
                <div
                  className="pointer-events-none hidden flex-col items-center gap-7 sm:flex"
                  aria-hidden="true"
                >
                  {floatingPhotos.slice(2, 4).map((photo, idx) => (
                    <motion.div
                      key={photo.id}
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { y: [0, -6, 0] }
                      }
                      transition={{
                        duration: 3.8 + idx * 0.4,
                        delay: 0.5 + idx * 0.35,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      style={{ rotate: idx === 0 ? '6deg' : '-5deg' }}
                      className="relative w-20 rounded-md border border-pink-100/80 bg-[#fffdf9] p-1.5 pb-3.5 shadow-[0_14px_28px_rgba(10,2,18,0.52)] md:w-[88px]"
                    >
                      <span className="absolute -top-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-amber-300/90 shadow-sm" />
                      <img
                        src={photo.src}
                        alt=""
                        className="aspect-[5/6] w-full rounded-[3px] object-cover"
                      />
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Mobile Scrapbook Strip (non-overlapping, symmetrical) */}
              <div
                className="pointer-events-none mt-7 flex items-center justify-center gap-2.5 sm:hidden"
                aria-hidden="true"
              >
                {floatingPhotos.map((photo, idx) => (
                  <motion.div
                    key={photo.id}
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { y: [0, -4, 0] }
                    }
                    transition={{
                      duration: 3.2 + idx * 0.25,
                      delay: idx * 0.2,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      rotate: ['-5deg', '4deg', '-4deg', '5deg'][idx],
                    }}
                    className="relative w-16 rounded border border-pink-100/80 bg-[#fffdf9] p-1 pb-2.5 shadow-[0_10px_20px_rgba(10,2,18,0.5)]"
                  >
                    <img
                      src={photo.src}
                      alt=""
                      className="aspect-[5/6] w-full rounded-[2px] object-cover"
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </Tilt3DCard>
        </>
      ) : (
        /* STEP 3 — Full-screen Emotional Final Birthday Wish */
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="glass-card flex w-full max-w-2xl flex-col items-center rounded-3xl px-6 py-10 text-center sm:px-12 sm:py-14"
        >
          <motion.div
            animate={{ scale: [1, 1.22, 1] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="mb-5 text-6xl"
            aria-hidden="true"
          >
            ❤️
          </motion.div>

          <div className="space-y-5">
            {PAGE_8_CONTENT.finalMessage.map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.35 }}
                className={
                  i === PAGE_8_CONTENT.finalMessage.length - 1
                    ? 'font-handwritten glow-pink-text text-4xl font-bold text-amber-200 sm:text-5xl'
                    : 'font-serif-romantic text-xl leading-relaxed text-pink-50/95 sm:text-2xl'
                }
              >
                {line}
              </motion.p>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              resetJourney();
              goToPage(1);
            }}
            className="mt-10 inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-200/35 bg-white/10 px-6 py-2.5 text-xs font-semibold text-pink-100 transition hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Surprise
          </button>
        </motion.div>
      )}

      {/* Guided Sequence Modals: Step 1 (Message) -> Step 2 (Memories) -> Step 3 (Final Wish) */}
      <Modal
        isOpen={revealStep === 1}
        onClose={() => setRevealStep(0)}
        title={PAGE_8_CONTENT.step1Title}
      >
        <div className="space-y-3 text-left">
          {PAGE_8_CONTENT.step1Message.map((line, idx) => (
            <p
              key={idx}
              className="font-serif-romantic text-xl leading-relaxed text-pink-50/95"
            >
              {line}
            </p>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setRevealStep(2)}
            className="cta-glow-btn cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white"
          >
            Next Surprise →
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={revealStep === 2}
        onClose={() => setRevealStep(0)}
        title={PAGE_8_CONTENT.step2Title}
        maxWidthClass="max-w-2xl"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PAGE_8_CONTENT.galleryPhotos.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() =>
                setActivePhotoSrc({ src: photo.src, caption: photo.caption })
              }
              className="polaroid-frame cursor-pointer text-left transition hover:scale-[1.03]"
            >
              <img
                src={photo.src}
                alt={photo.caption}
                className="aspect-[5/6] w-full rounded-sm object-cover"
              />
              <p className="font-handwritten mt-1.5 line-clamp-1 text-center text-sm text-rose-950">
                {photo.caption}
              </p>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {activePhotoSrc && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePhotoSrc(null)}
              className="mt-4 rounded-2xl border border-pink-200/30 bg-black/45 p-3 text-center"
            >
              <img
                src={activePhotoSrc.src}
                alt={activePhotoSrc.caption}
                className="mx-auto max-h-60 rounded-lg object-contain"
              />
              <p className="mt-2 text-sm text-pink-100">{activePhotoSrc.caption}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setRevealStep(3)}
            className="cta-glow-btn cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white"
          >
            Final Wish →
          </button>
        </div>
      </Modal>
    </section>
  );
};
