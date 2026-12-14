import React from 'react';
import { motion } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT, PAGE_6_CONTENT } from '../data/content';

export const SpecialMessage: React.FC = () => {
  const { envelopeOpened, markEnvelopeOpened, goToPage } = useJourney();
  const sidePhoto = PAGE_4_CONTENT.photos[0];

  return (
    <section
      aria-label="A Special Message for You"
      className="mx-auto flex w-full max-w-4xl flex-col items-center"
    >
      <div className="mb-6 text-center">
        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_6_CONTENT.heading}
        </h1>
      </div>

      {!envelopeOpened ? (
        <motion.button
          type="button"
          onClick={markEnvelopeOpened}
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.98 }}
          aria-label="Open love letter envelope"
          className="glass-card group relative flex w-full max-w-md cursor-pointer flex-col items-center rounded-3xl p-8 text-center sm:p-10"
        >
          {/* Decorative Envelope SVG */}
          <div className="relative mb-5 w-48 sm:w-56">
            <svg viewBox="0 0 220 150" className="w-full drop-shadow-[0_14px_26px_rgba(236,72,153,0.45)]">
              <rect x="10" y="25" width="200" height="115" rx="14" fill="#fff1f2" stroke="#fbcfe8" strokeWidth="3" />
              <path d="M10 30 L110 92 L210 30" fill="#ffe4e6" stroke="#f9a8d4" strokeWidth="2.5" />
              <path d="M10 140 L82 82 M210 140 L138 82" stroke="#fbcfe8" strokeWidth="2" />
              <circle cx="110" cy="88" r="16" fill="#f43f5e" />
              <text x="110" y="94" textAnchor="middle" fontSize="16" fill="#fff">❤️</text>
            </svg>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-pink-500/25 px-5 py-2.5 text-sm font-bold text-pink-100 transition group-hover:bg-pink-500/40">
            <MailOpen className="h-4 w-4 text-amber-200" />
            Tap to Open Letter 💌
          </span>
        </motion.button>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="grid w-full grid-cols-1 items-center gap-8 md:grid-cols-12"
        >
          {/* Letter Paper */}
          <div className="relative rounded-3xl border border-rose-200/60 bg-gradient-to-br from-[#fff9f5] via-[#fff2f4] to-[#ffeaf0] p-6 text-rose-950 shadow-[0_20px_50px_rgba(12,2,20,0.55)] sm:p-9 md:col-span-8">
            <div className="mb-4 flex items-center justify-between border-b border-rose-200/70 pb-3">
              <span className="text-xl" aria-hidden="true">🌹</span>
              <span className="font-handwritten text-xl text-rose-600">For You</span>
              <span className="text-xl" aria-hidden="true">💌</span>
            </div>

            <div className="space-y-4">
              {PAGE_6_CONTENT.letterParagraphs.map((paragraph, idx) => (
                <motion.p
                  key={idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 + idx * 0.22, duration: 0.45 }}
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
          </div>

          {/* Decorative Side Polaroid */}
          <motion.div
            initial={{ opacity: 0, rotate: 6 }}
            animate={{ opacity: 1, rotate: 3 }}
            transition={{ delay: 0.35 }}
            className="mx-auto w-56 sm:w-64 md:col-span-4"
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

      {/* Next Button */}
      <div className="mt-9">
        <button
          type="button"
          onClick={() => goToPage(7)}
          className="cta-glow-btn cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
        >
          {PAGE_6_CONTENT.nextLabel}
        </button>
      </div>
    </section>
  );
};
