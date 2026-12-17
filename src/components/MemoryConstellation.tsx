import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { PAGE_8_CONTENT } from '../data/content';

export const MemoryConstellation: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const stars = PAGE_8_CONTENT.constellationStars;
  const [selectedId, setSelectedId] = useState<string>(stars[0].id);

  const activeStar = stars.find((s) => s.id === selectedId) ?? stars[0];

  return (
    <div className="flex w-full flex-col items-center">
      <p className="mb-3 text-xs font-medium tracking-wide text-pink-200/85">
        Tap any glowing star to read a little reason why you mean so much ✨
      </p>

      {/* Interactive Night Sky Constellation */}
      <div className="relative h-56 w-full overflow-hidden rounded-2xl border border-pink-200/25 bg-gradient-to-b from-[#160524]/90 via-[#240a38]/85 to-[#2d0c42]/90 shadow-inner sm:h-64">
        {/* Delicate Constellation Lines */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {stars.slice(0, -1).map((s, idx) => {
            const next = stars[idx + 1];
            return (
              <line
                key={s.id}
                x1={s.x}
                y1={s.y}
                x2={next.x}
                y2={next.y}
                stroke="rgba(253, 230, 138, 0.28)"
                strokeWidth="0.45"
                strokeDasharray="1.5 1.5"
              />
            );
          })}
        </svg>

        {/* Interactive Glowing Stars */}
        {stars.map((star, idx) => {
          const isSelected = star.id === selectedId;
          return (
            <motion.button
              key={star.id}
              type="button"
              onClick={() => setSelectedId(star.id)}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : { scale: isSelected ? [1.15, 1.28, 1.15] : [1, 1.12, 1] }
              }
              transition={{
                duration: 2.2,
                delay: idx * 0.25,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              aria-label={`Star: ${star.label}`}
              className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full transition sm:h-9 sm:w-9 ${
                  isSelected
                    ? 'bg-amber-300/30 shadow-[0_0_20px_rgba(253,230,138,0.9)] ring-1 ring-amber-200'
                    : 'bg-pink-300/15 hover:bg-amber-200/25'
                }`}
              >
                <Sparkles
                  className={`h-4 w-4 ${
                    isSelected ? 'text-amber-200' : 'text-pink-200/85'
                  }`}
                />
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Star Note */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStar.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="mt-4 w-full rounded-2xl border border-amber-200/25 bg-white/10 px-5 py-4 text-center"
        >
          <p className="text-xs font-bold tracking-widest text-amber-200 uppercase">
            {activeStar.label}
          </p>
          <p className="font-serif-romantic mt-1.5 text-xl leading-relaxed text-pink-50">
            {activeStar.note}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
