import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, RotateCcw } from 'lucide-react';
import { GiftBoxIllustration } from '../components/GiftBoxIllustration';
import { MemoryConstellation } from '../components/MemoryConstellation';
import { Modal } from '../components/Modal';
import { TypewriterLetter } from '../components/TypewriterLetter';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { Tilt3DCard } from '../components/Tilt3DCard';
import {
  CuteTeddyIllustration,
  FairyLightsGarland,
  RoseAccent,
} from '../components/RomanticDecorations';
import { useJourney } from '../context/JourneyContext';
import { PAGE_8_CONTENT, SITE_ASSETS } from '../data/content';
import { downloadDigitalKeepsake } from '../utils/keepsake';

type RevealStep = 0 | 1 | 2 | 3 | 4;

export const FinalSurprise: React.FC = () => {
  const { resetJourney, goToPage } = useJourney();
  const [boxOpened, setBoxOpened] = useState(false);
  const [revealStep, setRevealStep] = useState<RevealStep>(0);
  const [galleryIndex, setGalleryIndex] = useState<number | null>(null);
  const [letterDone, setLetterDone] = useState(false);
  const [keepsakeSaved, setKeepsakeSaved] = useState(false);

  const handleSaveKeepsake = async () => {
    const ok = await downloadDigitalKeepsake();
    if (ok) {
      setKeepsakeSaved(true);
      window.setTimeout(() => setKeepsakeSaved(false), 3000);
    }
  };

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

          {/* Centralized Interactive 3D Gift Stage */}
          <Tilt3DCard maxTilt={5} className="w-full max-w-xl">
            <div className="glass-card relative flex w-full flex-col items-center overflow-hidden rounded-3xl px-6 pb-10 pt-3 sm:px-10">
              <FairyLightsGarland className="mb-3 h-8 w-full" />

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
          </Tilt3DCard>
        </>
      ) : (
        /* STEP 3 — Full-screen Emotional Final Birthday Wish */
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="glass-card relative flex w-full max-w-2xl flex-col items-center overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16"
        >
          {/* Personal Hand-Holding Photo Background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 scale-105 blur-[2px]"
            style={{
              backgroundImage: `url('${SITE_ASSETS.finalWishBg}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 44%',
              backgroundRepeat: 'no-repeat',
            }}
          />

          {/* Subtle Dark Purple/Pink Vignette for Crisp Readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
            style={{
              background:
                'radial-gradient(circle at 50% 45%, rgba(36, 11, 54, 0.56) 0%, rgba(30, 8, 46, 0.78) 65%, rgba(16, 4, 26, 0.9) 100%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center">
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
                      ? 'font-handwritten glow-gold-text text-4xl font-bold text-amber-200 sm:text-5xl'
                      : 'font-serif-romantic text-xl leading-relaxed text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-2xl'
                  }
                >
                  {line}
                </motion.p>
              ))}
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleSaveKeepsake}
                className="cta-glow-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold text-white sm:text-sm"
              >
                <Download className="h-3.5 w-3.5" />
                {keepsakeSaved ? 'Keepsake Saved ✨' : 'Save Digital Keepsake 💌'}
              </button>

              <button
                type="button"
                onClick={() => {
                  resetJourney();
                  goToPage(1);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-pink-200/45 bg-black/35 px-6 py-2.5 text-xs font-semibold text-pink-100 backdrop-blur-sm transition hover:bg-black/50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Surprise
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Guided Sequence Modals: Step 1 (Message) -> Step 2 (Memories) -> Step 3 (Final Wish) */}
      <Modal
        isOpen={revealStep === 1}
        onClose={() => {
          setLetterDone(false);
          setRevealStep(0);
        }}
        title={PAGE_8_CONTENT.step1Title}
      >
        <TypewriterLetter
          paragraphs={PAGE_8_CONTENT.step1Message}
          isActive={revealStep === 1}
          onComplete={() => setLetterDone(true)}
        />
        {letterDone && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mt-6 flex justify-end"
          >
            <button
              type="button"
              onClick={() => {
                setLetterDone(false);
                setRevealStep(2);
              }}
              className="cta-glow-btn cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white"
            >
              Next Surprise →
            </button>
          </motion.div>
        )}
      </Modal>

      <Modal
        isOpen={revealStep === 2}
        onClose={() => setRevealStep(0)}
        title={PAGE_8_CONTENT.step2Title}
        maxWidthClass="max-w-2xl"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PAGE_8_CONTENT.galleryPhotos.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setGalleryIndex(idx)}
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

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setGalleryIndex(null);
              setRevealStep(3);
            }}
            className="cta-glow-btn cursor-pointer rounded-full px-7 py-2.5 text-sm font-bold text-white"
          >
            Next Surprise →
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={revealStep === 3}
        onClose={() => setRevealStep(0)}
        title={PAGE_8_CONTENT.constellationTitle}
        maxWidthClass="max-w-xl"
      >
        <MemoryConstellation />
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

      <PhotoLightbox
        photos={PAGE_8_CONTENT.galleryPhotos}
        selectedIndex={galleryIndex}
        onSelectIndex={setGalleryIndex}
      />
    </section>
  );
};
