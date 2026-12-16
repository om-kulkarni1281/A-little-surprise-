import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Sparkles } from 'lucide-react';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT } from '../data/content';

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const photos = PAGE_4_CONTENT.photos;

  // Track which memory chapter is currently in view for the subtle progress indicator
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(idx)) {
              setActiveChapter(idx);
            }
          }
        }
      },
      { threshold: 0.45 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [photos.length]);

  return (
    <section
      aria-label="Our Memory Lane"
      className="mx-auto flex w-full max-w-5xl flex-col items-center"
    >
      {/* Full-Screen Cinematic Introduction */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="flex min-h-[72dvh] w-full flex-col items-center justify-center px-2 text-center"
      >
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-pink-300/30 bg-pink-500/15 px-4 py-1 text-xs font-semibold tracking-widest text-pink-200 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-amber-300" />
          {PAGE_4_CONTENT.heading}
        </span>

        <h1 className="font-handwritten glow-pink-text max-w-3xl text-4xl leading-tight font-bold text-cream sm:text-6xl">
          {PAGE_4_CONTENT.introQuote}
        </h1>

        <p className="font-serif-romantic mt-4 max-w-md text-lg text-pink-100/90 italic sm:text-xl">
          {PAGE_4_CONTENT.subtitle}
        </p>

        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-10 flex h-10 w-10 items-center justify-center rounded-full border border-pink-200/30 bg-white/10 text-pink-100"
          aria-hidden="true"
        >
          <ChevronDown className="h-5 w-5" />
        </motion.div>
      </motion.div>

      {/* Subtle Sticky Journey Progress Indicator */}
      <div
        className="glass-pill sticky top-4 z-20 mb-8 inline-flex items-center gap-3 rounded-full px-4 py-2"
        aria-label={`Memory ${activeChapter + 1} of ${photos.length}`}
      >
        <span className="text-xs font-bold tracking-wider text-amber-200">
          0{activeChapter + 1} / 0{photos.length}
        </span>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {photos.map((p, idx) => (
            <span
              key={p.id}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeChapter
                  ? 'w-5 bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.85)]'
                  : idx < activeChapter
                    ? 'w-2 bg-rose-300/80'
                    : 'w-2 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Seven Cinematic Memory Chapters */}
      <div className="flex w-full flex-col gap-16 sm:gap-24">
        {photos.map((photo, index) => {
          const isReversed = index % 2 === 1;
          return (
            <motion.article
              key={photo.id}
              ref={(el) => {
                chapterRefs.current[index] = el;
              }}
              data-index={index}
              initial={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 36, scale: 0.96 }
              }
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className={`mx-auto flex w-full max-w-4xl flex-col items-center gap-7 md:gap-10 ${
                isReversed ? 'md:flex-row-reverse' : 'md:flex-row'
              }`}
            >
              {/* Large Prominent Photograph (~70% width) */}
              <div className="relative w-full md:w-[64%]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-pink-500/18 via-rose-400/10 to-amber-300/15 blur-2xl"
                />
                <Tilt3DCard maxTilt={5} className="relative w-full">
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    aria-label={`View memory ${index + 1}: ${photo.caption}`}
                    className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl border border-pink-100/35 bg-[#fffdf9]/95 p-2.5 shadow-[0_24px_55px_rgba(10,2,18,0.65)] transition hover:shadow-[0_28px_65px_rgba(236,72,153,0.3)] focus-visible:outline-2 focus-visible:outline-pink-300 sm:p-3.5"
                  >
                    <div className="overflow-hidden rounded-xl bg-purple-950/60">
                      <img
                        src={photo.src}
                        alt={photo.caption}
                        loading="lazy"
                        className="mx-auto max-h-[68dvh] w-full object-contain transition duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  </button>
                </Tilt3DCard>
              </div>

              {/* Elegant Caption & Chapter Details */}
              <div
                className={`flex w-full flex-col items-center text-center md:w-[36%] ${
                  isReversed ? 'md:items-end md:text-right' : 'md:items-start md:text-left'
                }`}
              >
                <span className="mb-2 rounded-full border border-pink-200/30 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-widest text-amber-200 uppercase">
                  {photo.dateLabel}
                </span>
                <p className="font-handwritten glow-pink-text text-3xl leading-snug text-cream sm:text-4xl">
                  {photo.caption}
                </p>
              </div>
            </motion.article>
          );
        })}
      </div>

      {/* Final Emotional Section */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.65 }}
        className="glass-card mt-20 flex w-full max-w-2xl flex-col items-center rounded-3xl px-6 py-10 text-center sm:px-10 sm:py-12"
      >
        <p className="font-handwritten glow-gold-text text-3xl leading-relaxed font-bold text-amber-100 sm:text-4xl">
          {PAGE_4_CONTENT.finalQuote}
        </p>

        <button
          type="button"
          onClick={() => goToPage(5)}
          className="cta-glow-btn mt-8 cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
        >
          {PAGE_4_CONTENT.nextLabel}
        </button>
      </motion.div>

      {/* Full-Screen 3D Lightbox Modal */}
      <PhotoLightbox
        photos={photos}
        selectedIndex={selectedIndex}
        onSelectIndex={setSelectedIndex}
      />
    </section>
  );
};
