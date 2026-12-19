import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { MemoryUniverse3D } from '../components/MemoryUniverse3D';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT } from '../data/content';

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const photos = PAGE_4_CONTENT.photos;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(prefersReducedMotion);

  const handleStepSelect = (dir: -1 | 1) => {
    const base = selectedIndex !== null ? selectedIndex : activeIndex;
    const nextIdx = (base + dir + photos.length) % photos.length;
    setActiveIndex(nextIdx);
    setSelectedIndex(nextIdx);
  };

  return (
    <section
      aria-label="Our Memory Universe"
      className="relative mx-auto flex w-full max-w-6xl flex-col items-center overflow-x-clip text-center"
    >
      {/* Editorial Heading */}
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 flex w-full flex-col items-center px-2 pt-1 pb-2"
      >
        <h1 className="font-handwritten glow-pink-text max-w-3xl text-4xl leading-tight font-bold text-cream sm:text-5xl lg:text-6xl">
          {PAGE_4_CONTENT.introQuote}
        </h1>
        <p className="font-serif-romantic mt-1.5 max-w-xl text-base text-pink-100/90 italic sm:text-xl">
          Drag to orbit our universe & tap any glowing memory ✨
        </p>
      </motion.div>

      {/* Active Memory Indicator Pill */}
      <div
        className="glass-pill relative z-10 mt-1 mb-2 inline-flex items-center gap-3 rounded-full px-4 py-1.5"
        aria-label={`Memory ${activeIndex + 1} of ${photos.length}`}
      >
        <span className="text-xs font-bold tracking-wider text-amber-200">
          0{activeIndex + 1} / 0{photos.length}
        </span>
        <div className="flex items-center gap-1.5">
          {photos.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setSelectedIndex(idx);
              }}
              aria-label={`Open memory ${idx + 1}: ${p.caption}`}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-5 bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.85)]'
                  : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Three.js 3D Memory Universe Stage */}
      <div className="relative z-10 w-full">
        <MemoryUniverse3D
          photos={photos}
          selectedIndex={selectedIndex}
          paused={paused}
          onSelectPhoto={(idx) => {
            setActiveIndex(idx);
            setSelectedIndex(idx);
          }}
          onActiveChange={setActiveIndex}
        />
      </div>

      {/* Universe Controls */}
      <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => handleStepSelect(-1)}
          aria-label="Open previous memory"
          className="glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-pink-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-pink-300"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setPaused((prev) => !prev)}
          aria-label={paused ? 'Resume 3D orbit' : 'Pause 3D orbit'}
          className="glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-pink-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-pink-300"
        >
          {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          <span>{paused ? 'Orbit Paused' : 'Orbiting Heart ❤️'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleStepSelect(1)}
          aria-label="Open next memory"
          className="glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-pink-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-pink-300"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Final Emotional Quote + Next Page CTA */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.12 }}
        className="glass-card relative z-10 mt-6 flex w-full max-w-2xl flex-col items-center rounded-3xl px-6 py-7 text-center sm:px-10"
      >
        <p className="font-handwritten glow-gold-text text-2xl leading-relaxed font-bold text-amber-100 sm:text-3xl">
          {PAGE_4_CONTENT.finalQuote}
        </p>

        <button
          type="button"
          onClick={() => goToPage(5)}
          className="cta-glow-btn mt-5 cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
        >
          {PAGE_4_CONTENT.nextLabel}
        </button>
      </motion.div>

      {/* Foreground Glassmorphism 3D Lightbox Modal */}
      <PhotoLightbox
        photos={photos}
        selectedIndex={selectedIndex}
        onSelectIndex={(idx) => {
          setSelectedIndex(idx);
          if (idx !== null) setActiveIndex(idx);
        }}
      />
    </section>
  );
};
