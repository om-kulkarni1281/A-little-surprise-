import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { GiftBoxIllustration } from '../components/GiftBoxIllustration';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_1_CONTENT } from '../data/content';

export const BirthdayWelcome: React.FC = () => {
  const { goToPage } = useJourney();

  return (
    <section
      aria-label="Birthday Welcome"
      className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-8 py-4 md:grid-cols-12 md:gap-10"
    >
      {/* Left: Large Romantic Heading & CTA */}
      <motion.div
        initial={{ opacity: 0, x: -24, rotateY: -6 }}
        animate={{ opacity: 1, x: 0, rotateY: 0 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        style={{ transformStyle: 'preserve-3d' }}
        className="flex flex-col items-center text-center md:col-span-7 md:items-start md:text-left"
      >
        <span className="mb-3 inline-flex items-center gap-2 border-b border-amber-200/35 pb-1 text-[11px] font-semibold tracking-[0.28em] text-amber-200/90 uppercase">
          <Sparkles className="h-3 w-3 text-amber-300" />
          Chapter I • Birthday Edition
        </span>

        <h1 className="font-handwritten glow-pink-text text-5xl leading-tight font-bold text-cream sm:text-6xl lg:text-7xl">
          {PAGE_1_CONTENT.heading}
        </h1>

        <p className="font-serif-romantic mt-4 max-w-lg text-lg text-pink-100/90 italic sm:text-xl md:hidden">
          {PAGE_1_CONTENT.message}
        </p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row md:items-start">
          <button
            type="button"
            onClick={() => goToPage(2)}
            className="cta-glow-btn cursor-pointer rounded-full px-8 py-4 text-sm font-bold tracking-wider text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:text-base"
          >
            {PAGE_1_CONTENT.cta}
          </button>
        </div>
      </motion.div>

      {/* Right: Personalized Message Card + Animated Gift Box */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.15, ease: 'easeOut' }}
        className="md:col-span-5"
      >
        <Tilt3DCard maxTilt={6}>
          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="glass-card relative flex flex-col items-center rounded-3xl p-6 text-center sm:p-8"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transform: 'translateZ(26px)' }}
              className="mb-4"
            >
              <GiftBoxIllustration colorScheme="rose" size="md" showTag />
            </motion.div>

            <p className="font-serif-romantic hidden text-xl leading-relaxed text-pink-50/95 md:block">
              {PAGE_1_CONTENT.message}
            </p>

            <div className="editorial-rule my-3 w-2/3" aria-hidden="true" />

            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.2em] text-amber-200/90 uppercase">
              <span>Made with all my love</span>
              <span aria-hidden="true">💗</span>
            </div>
          </div>
        </Tilt3DCard>
      </motion.div>
    </section>
  );
};
