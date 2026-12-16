import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { RoseAccent } from '../components/RomanticDecorations';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT, PAGE_6_CONTENT } from '../data/content';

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
  const timersRef = useRef<number[]>([]);
  const sidePhoto = PAGE_4_CONTENT.photos[0];

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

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

            {/* 3D Cream-Pink Envelope */}
            <button
              type="button"
              onClick={startOpeningSequence}
              disabled={stage !== 'sealed'}
              aria-label="Open love letter envelope"
              className="group relative w-full max-w-[330px] cursor-pointer focus-visible:outline-2 focus-visible:outline-pink-300 disabled:cursor-default sm:max-w-[370px]"
              style={{ perspective: '1000px' }}
            >
              <div className="relative h-52 w-full rounded-2xl border border-pink-200/70 bg-gradient-to-b from-[#fff5f7] to-[#ffe4ec] shadow-[0_22px_50px_rgba(12,2,20,0.55),0_0_24px_rgba(236,72,153,0.28)] sm:h-56">
                {/* Inner Envelope Lining */}
                <div className="absolute inset-x-3 top-2 h-24 rounded-t-xl bg-gradient-to-b from-rose-200/70 to-pink-100/50" />

                {/* Sliding Cream Letter Preview inside Envelope */}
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
          /* Unfolded Cream & Soft-Pink Letter */
          <motion.div
            key="letter-stage"
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-12"
          >
            {/* Cream Paper Texture Letter Card (scrollable if long on mobile) */}
            <div className="relative max-h-[62dvh] overflow-y-auto rounded-3xl border-2 border-pink-200/80 bg-gradient-to-br from-[#fffaf5] via-[#fff3f5] to-[#ffeaf1] p-6 text-rose-950 shadow-[0_24px_55px_rgba(12,2,20,0.58),0_0_30px_rgba(251,207,232,0.22)] sm:p-9 md:col-span-8">
              <div className="mb-4 flex items-center justify-between border-b border-rose-200/75 pb-3">
                <RoseAccent className="h-8 w-8" />
                <span className="font-handwritten text-2xl font-bold text-rose-600">
                  My Special Letter
                </span>
                <span className="text-xl" aria-hidden="true">💌</span>
              </div>

              <div className="space-y-4">
                {PAGE_6_CONTENT.letterParagraphs.map((paragraph, idx) => (
                  <motion.p
                    key={idx}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.14 + idx * 0.18, duration: 0.45 }}
                    className={`leading-relaxed ${
                      idx === 0
                        ? 'font-handwritten text-3xl font-bold text-rose-700'
                        : 'font-serif-romantic text-xl font-medium text-rose-950/90 sm:text-2xl'
                    }`}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-end gap-2 text-sm text-rose-500">
                <span aria-hidden="true">🌹</span>
                <span className="font-handwritten text-xl">Forever yours</span>
                <span aria-hidden="true">❤️</span>
              </div>
            </div>

            {/* Decorative Side Polaroid */}
            <motion.div
              initial={{ opacity: 0, rotate: 6 }}
              animate={{ opacity: 1, rotate: 3 }}
              transition={{ delay: 0.3 }}
              className="mx-auto w-52 sm:w-60 md:col-span-4"
            >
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
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions below Letter: Replay + Continue to Page 7 */}
      {stage === 'opened' && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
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
    </section>
  );
};
