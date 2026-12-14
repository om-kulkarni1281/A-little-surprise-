import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Film, RotateCcw } from 'lucide-react';
import { GiftBoxIllustration } from '../components/GiftBoxIllustration';
import { Modal } from '../components/Modal';
import { useJourney } from '../context/JourneyContext';
import {
  PAGE_4_CONTENT,
  PAGE_8_CONTENT,
  SITE_ASSETS,
} from '../data/content';

type RevealStep = 0 | 1 | 2 | 3 | 4;

export const FinalSurprise: React.FC = () => {
  const { resetJourney, goToPage } = useJourney();
  const [boxOpened, setBoxOpened] = useState(false);
  const [revealStep, setRevealStep] = useState<RevealStep>(0);
  const [activePhotoSrc, setActivePhotoSrc] = useState<{
    src: string;
    caption: string;
  } | null>(null);
  const [videoMissing, setVideoMissing] = useState(false);

  const floatingPhotos = PAGE_4_CONTENT.photos.slice(0, 4);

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
      {revealStep < 4 ? (
        <>
          <div className="mb-6">
            <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
              {PAGE_8_CONTENT.heading}
            </h1>
            <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
              {PAGE_8_CONTENT.subtitle}
            </p>
          </div>

          {/* Centralized Interactive Gift Stage */}
          <div className="glass-card relative flex w-full max-w-2xl flex-col items-center overflow-hidden rounded-3xl px-6 py-10 sm:px-10">
            {/* Decorative Floating Polaroids around the Box (Desktop) */}
            <div className="pointer-events-none hidden sm:block" aria-hidden="true">
              {floatingPhotos.map((photo, idx) => {
                const posClasses = [
                  'left-5 top-6 -rotate-12',
                  'right-5 top-6 rotate-12',
                  'left-6 bottom-6 rotate-6',
                  'right-6 bottom-6 -rotate-6',
                ][idx];
                return (
                  <div
                    key={photo.id}
                    className={`polaroid-frame absolute w-20 opacity-85 ${posClasses}`}
                  >
                    <img
                      src={photo.src}
                      alt=""
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mb-3 flex items-center gap-4 text-3xl" aria-hidden="true">
              <span>🌹</span>
              <span>🧸</span>
              <span>✨</span>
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
        </>
      ) : (
        /* STEP 4 — Full-screen Emotional Final Birthday Wish */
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
            {PAGE_8_CONTENT.step4Message.map((line, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.35 }}
                className={
                  i === PAGE_8_CONTENT.step4Message.length - 1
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

      {/* Guided Sequence Modals: Step 1 -> Step 2 -> Step 3 -> Step 4 */}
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
          {PAGE_4_CONTENT.photos.map((photo) => (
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
            Next Surprise →
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={revealStep === 3}
        onClose={() => setRevealStep(0)}
        title={PAGE_8_CONTENT.step3Title}
        maxWidthClass="max-w-xl"
      >
        {videoMissing ? (
          <div className="flex flex-col items-center rounded-2xl border border-pink-200/25 bg-black/30 px-5 py-10 text-center">
            <Film className="mb-3 h-10 w-10 text-amber-300" />
            <p className="font-serif-romantic text-xl text-pink-100">
              Your special video will appear here once you add{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm text-amber-200">
                public/assets/video/birthday-video.mp4
              </code>
              .
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-pink-200/25 bg-black">
            <video
              controls
              playsInline
              preload="metadata"
              onError={() => setVideoMissing(true)}
              className="aspect-video w-full"
            >
              <source src={SITE_ASSETS.birthdayVideo} type="video/mp4" />
            </video>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => setRevealStep(4)}
            className="cta-glow-btn cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white"
          >
            Final Wish →
          </button>
        </div>
      </Modal>
    </section>
  );
};
