import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles, X, ZoomIn } from 'lucide-react';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT, PAGE_6_CONTENT, SITE_ASSETS } from '../data/content';

type EnvelopeStage = 'sealed' | 'unsealing' | 'opening' | 'opened';

const SPARKLES = [
  { id: 1, top: '-10%', left: '12%', delay: 0 },
  { id: 2, top: '18%', right: '-8%', delay: 0.4 },
  { id: 3, bottom: '12%', left: '-7%', delay: 0.8 },
  { id: 4, bottom: '-8%', right: '14%', delay: 1.1 },
];

export const SpecialMessage: React.FC = () => {
  const { envelopeOpened, markEnvelopeOpened, goToPage } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<EnvelopeStage>(
    envelopeOpened ? 'opened' : 'sealed'
  );
  const [isZoomed, setIsZoomed] = useState(false);
  const timersRef = useRef<number[]>([]);
  const sidePhoto = PAGE_4_CONTENT.photos[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  useEffect(() => {
    if (!isZoomed) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isZoomed]);

  const startOpeningSequence = () => {
    if (stage !== 'sealed') return;

    if (prefersReducedMotion) {
      setStage('opened');
      markEnvelopeOpened();
      return;
    }

    clearTimers();
    setStage('unsealing');

    const t1 = window.setTimeout(() => {
      setStage('opening');
    }, 450);

    const t2 = window.setTimeout(() => {
      setStage('opened');
      markEnvelopeOpened();
    }, 1250);

    timersRef.current.push(t1, t2);
  };

  const handleReplay = () => {
    clearTimers();
    setIsZoomed(false);
    setStage('sealed');
  };

  const isEnvelopeVisible = stage !== 'opened';

  return (
    <section
      aria-label="A Special Message for You"
      className="mx-auto flex w-full max-w-4xl flex-col items-center"
    >
      {/* Heading & Instruction */}
      <div className="mb-6 text-center">
        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_6_CONTENT.heading}
        </h1>
        <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
          {PAGE_6_CONTENT.subtitle}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {isEnvelopeVisible ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.4 }}
            className="relative flex w-full max-w-md flex-col items-center py-4"
          >
            {/* Subtle Golden Sparkles & Floating Hearts */}
            {!prefersReducedMotion && (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                {SPARKLES.map((s) => (
                  <motion.span
                    key={s.id}
                    style={{
                      top: s.top,
                      bottom: s.bottom,
                      left: s.left,
                      right: s.right,
                    }}
                    animate={{
                      y: [0, -8, 0],
                      opacity: [0.45, 1, 0.45],
                      scale: [0.9, 1.15, 0.9],
                    }}
                    transition={{
                      duration: 2.6,
                      delay: s.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="absolute text-lg"
                  >
                    {s.id % 2 === 0 ? '✨' : '💗'}
                  </motion.span>
                ))}
              </div>
            )}

            {/* 3D Cream-Pink Envelope with Interactive Tilt */}
            <Tilt3DCard maxTilt={5} className="w-full max-w-[330px] sm:max-w-[370px]">
              <button
                type="button"
                onClick={startOpeningSequence}
                disabled={stage !== 'sealed'}
                aria-label="Open love letter envelope"
                className="group relative w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-pink-300 disabled:cursor-default"
                style={{ perspective: '1000px' }}
              >
              <div className="relative h-52 w-full rounded-2xl border border-pink-200/70 bg-gradient-to-b from-[#fff5f7] to-[#ffe4ec] shadow-[0_22px_50px_rgba(12,2,20,0.55),0_0_24px_rgba(236,72,153,0.28)] sm:h-56">
                {/* Inner Envelope Lining */}
                <div className="absolute inset-x-3 top-2 h-24 rounded-t-xl bg-gradient-to-b from-rose-200/70 to-pink-100/50" />

                {/* Sliding Letter Preview inside Envelope */}
                <motion.div
                  initial={false}
                  animate={
                    stage === 'opening'
                      ? { y: -76, opacity: 1 }
                      : { y: 6, opacity: 0.95 }
                  }
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  className="absolute inset-x-5 top-4 z-10 flex h-36 flex-col items-center justify-start rounded-xl border border-rose-200/80 bg-[#fffaf5] px-4 pt-3 shadow-md"
                >
                  <span className="font-handwritten text-xl text-rose-600">
                    For You ❤️
                  </span>
                  <div className="mt-2 h-1.5 w-3/4 rounded-full bg-rose-200/65" />
                  <div className="mt-2 h-1.5 w-1/2 rounded-full bg-rose-200/55" />
                </motion.div>

                {/* Front Envelope Pocket */}
                <svg
                  viewBox="0 0 360 220"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
                >
                  <path
                    d="M0 30 L180 132 L360 30 L360 220 L0 220 Z"
                    fill="#fff1f5"
                    stroke="#fbcfe8"
                    strokeWidth="2"
                  />
                  <path
                    d="M0 220 L145 112 M360 220 L215 112"
                    stroke="#f9a8d4"
                    strokeWidth="1.5"
                    opacity="0.7"
                  />
                </svg>

                {/* 3D Animated Top Flap */}
                <motion.div
                  initial={false}
                  animate={
                    stage === 'opening'
                      ? { rotateX: 175, zIndex: 5 }
                      : { rotateX: 0, zIndex: 30 }
                  }
                  transition={{ duration: 0.65, ease: 'easeInOut' }}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-32"
                >
                  <svg viewBox="0 0 360 130" preserveAspectRatio="none" className="h-full w-full drop-shadow-sm">
                    <path
                      d="M0 0 L360 0 L180 122 Z"
                      fill="#ffe4ec"
                      stroke="#f9a8d4"
                      strokeWidth="2"
                    />
                  </svg>
                </motion.div>

                {/* Heart-Shaped Wax Seal */}
                <AnimatePresence>
                  {stage === 'sealed' || stage === 'unsealing' ? (
                    <motion.div
                      key="wax-seal"
                      initial={{ scale: 1, opacity: 1 }}
                      animate={
                        stage === 'unsealing'
                          ? {
                              scale: [1, 1.3, 0.2],
                              opacity: [1, 1, 0],
                              rotate: [0, -8, 12],
                            }
                          : {
                              scale: [1, 1.06, 1],
                            }
                      }
                      transition={
                        stage === 'unsealing'
                          ? { duration: 0.45, ease: 'easeOut' }
                          : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                      }
                      className="pointer-events-none absolute left-1/2 top-[48%] z-40 -translate-x-1/2 -translate-y-1/2"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-rose-300/80 bg-gradient-to-br from-rose-500 via-rose-600 to-rose-800 shadow-[0_6px_20px_rgba(244,63,94,0.65)]">
                        <span className="text-xl text-rose-50" aria-hidden="true">
                          ❤️
                        </span>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
              </button>
            </Tilt3DCard>

            {/* Read My Letter CTA */}
            <button
              type="button"
              onClick={startOpeningSequence}
              disabled={stage !== 'sealed'}
              className="cta-glow-btn mt-7 inline-flex cursor-pointer items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-white disabled:opacity-70 sm:text-base"
            >
              <Sparkles className="h-4 w-4 text-amber-200" />
              {PAGE_6_CONTENT.readButtonLabel}
            </button>
          </motion.div>
        ) : (
          /* Uploaded Handwritten Letter + Side Polaroid */
          <motion.div
            key="letter-stage"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 26, scale: 0.94 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-12"
          >
            <div
              style={{ perspective: '1200px' }}
              className="mx-auto w-full max-w-xl md:col-span-8"
            >
              <motion.div
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 32, scale: 0.9, rotateX: -68 }
                }
                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                transition={{ type: 'spring', stiffness: 165, damping: 20 }}
                style={{
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                }}
              >
                <Tilt3DCard maxTilt={4} className="w-full">
                  <button
                    type="button"
                    onClick={() => setIsZoomed(true)}
                    aria-label="Zoom handwritten letter"
                    className="group relative w-full cursor-zoom-in overflow-hidden rounded-xl shadow-[0_24px_60px_rgba(10,2,18,0.68),0_0_28px_rgba(251,207,232,0.18)] transition hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-pink-300"
                  >
                    <img
                      src={SITE_ASSETS.handwrittenLetter}
                      alt="Handwritten birthday letter"
                      className="block h-auto w-full object-contain"
                    />
                    <span className="glass-pill absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-pink-100 opacity-90 transition group-hover:opacity-100">
                      <ZoomIn className="h-3.5 w-3.5 text-amber-200" />
                      Tap to zoom
                    </span>
                  </button>
                </Tilt3DCard>
              </motion.div>
            </div>

            {/* Decorative Side Polaroid */}
            <motion.div
              initial={{ opacity: 0, rotate: 6 }}
              animate={{ opacity: 1, rotate: 3 }}
              transition={{ delay: 0.25 }}
              className="mx-auto w-52 sm:w-60 md:col-span-4"
            >
              <Tilt3DCard maxTilt={6}>
                <div className="polaroid-frame">
                  <div className="aspect-[5/6] overflow-hidden rounded-sm bg-purple-950">
                    <img
                      src={sidePhoto.src}
                      alt={sidePhoto.caption}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="font-handwritten mt-2.5 text-center text-lg text-rose-950">
                    Always you ❤️
                  </p>
                </div>
              </Tilt3DCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions below Letter: Replay + Continue to Page 7 */}
      {stage === 'opened' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={handleReplay}
            className="glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 text-xs font-semibold text-pink-100 transition hover:bg-white/15 sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Replay Envelope
          </button>

          <button
            type="button"
            onClick={() => goToPage(7)}
            className="cta-glow-btn cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
          >
            {PAGE_6_CONTENT.nextLabel}
          </button>
        </motion.div>
      )}

      {/* Fullscreen Zoomable Lightbox for Comfortable Mobile Reading */}
      {isZoomed &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-auto bg-black/85 p-3 backdrop-blur-sm sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label="Zoomed handwritten letter"
            onClick={() => setIsZoomed(false)}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsZoomed(false);
              }}
              aria-label="Close letter zoom"
              className="fixed right-4 top-4 z-[110] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={SITE_ASSETS.handwrittenLetter}
              alt="Handwritten birthday letter"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[94dvh] w-auto max-w-full rounded-xl object-contain shadow-2xl"
            />
          </div>,
          document.body
        )}
    </section>
  );
};
