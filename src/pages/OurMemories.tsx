import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { MemoryPhoto, PAGE_4_CONTENT } from '../data/content';

interface MemoryChapterProps {
  photo: MemoryPhoto;
  index: number;
  prefersReducedMotion: boolean;
  onSelect: (index: number) => void;
  onBecomeActive: (index: number) => void;
}

const MemoryChapter: React.FC<MemoryChapterProps> = ({
  photo,
  index,
  prefersReducedMotion,
  onSelect,
  onBecomeActive,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isReversed = index % 2 === 1;

  // Bidirectional scroll-linked 3D progress (0 = entering bottom, 0.5 = centered, 1 = exiting top)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const rotateX = useTransform(
    scrollYProgress,
    [0, 0.28, 0.5, 0.72, 1],
    [16, 4, 0, -6, -18]
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.26, 0.5, 0.74, 1],
    [0.86, 0.97, 1, 0.97, 0.86]
  );
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.18, 0.5, 0.82, 1],
    [0.2, 0.95, 1, 0.95, 0.2]
  );
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [38, 0, -38]);
  const z = useTransform(scrollYProgress, [0, 0.5, 1], [-70, 0, -70]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onBecomeActive(index);
        }
      },
      { threshold: 0.45 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [index, onBecomeActive]);

  return (
    <div
      ref={containerRef}
      style={{ perspective: '1200px' }}
      className="w-full"
    >
      <motion.article
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                scale,
                opacity,
                y,
                z,
                transformStyle: 'preserve-3d',
              }
        }
        className={`mx-auto flex w-full max-w-4xl flex-col items-center gap-7 md:gap-10 ${
          isReversed ? 'md:flex-row-reverse' : 'md:flex-row'
        }`}
      >
        {/* Large Prominent Photograph */}
        <div className="relative w-full md:w-[64%]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-pink-500/18 via-rose-400/10 to-amber-300/15 blur-2xl"
          />
          <Tilt3DCard maxTilt={5} className="relative w-full">
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`View memory ${index + 1}: ${photo.caption}`}
              style={{ transformStyle: 'preserve-3d' }}
              className="group relative block w-full cursor-pointer rounded-2xl border border-pink-100/35 bg-[#fffdf9]/95 p-2.5 shadow-[0_24px_55px_rgba(10,2,18,0.65)] transition hover:shadow-[0_28px_65px_rgba(236,72,153,0.3)] focus-visible:outline-2 focus-visible:outline-pink-300 sm:p-3.5"
            >
              <div
                style={{ transform: 'translateZ(20px)' }}
                className="overflow-hidden rounded-xl bg-purple-950/60 shadow-inner"
              >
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

        {/* Elegant Caption & Chapter Details with 3D Depth */}
        <div
          style={{ transform: 'translateZ(28px)' }}
          className={`flex w-full flex-col items-center text-center md:w-[36%] ${
            isReversed
              ? 'md:items-end md:text-right'
              : 'md:items-start md:text-left'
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
    </div>
  );
};

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeChapter, setActiveChapter] = useState(0);
  const photos = PAGE_4_CONTENT.photos;

  return (
    <section
      aria-label="Our Memory Lane"
      className="mx-auto flex w-full max-w-5xl flex-col items-center"
    >
      {/* Compact Cinematic Introduction */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className="flex w-full flex-col items-center px-2 pt-1 pb-5 text-center sm:pt-2 sm:pb-7"
      >
        <h1 className="font-handwritten glow-pink-text max-w-3xl text-4xl leading-tight font-bold text-cream sm:text-5xl lg:text-6xl">
          {PAGE_4_CONTENT.introQuote}
        </h1>

        <p className="font-serif-romantic mt-2.5 max-w-md text-lg text-pink-100/90 italic sm:text-xl">
          {PAGE_4_CONTENT.subtitle}
        </p>

        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-4 flex h-9 w-9 items-center justify-center rounded-full border border-pink-200/30 bg-white/10 text-pink-100"
          aria-hidden="true"
        >
          <ChevronDown className="h-4 w-4" />
        </motion.div>
      </motion.div>

      {/* Subtle Sticky Journey Progress Indicator */}
      <div
        className="glass-pill sticky top-4 z-20 mb-6 inline-flex items-center gap-3 rounded-full px-4 py-2"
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

      {/* Seven Scroll-Driven 3D Memory Chapters */}
      <div className="flex w-full flex-col gap-16 sm:gap-24">
        {photos.map((photo, index) => (
          <MemoryChapter
            key={photo.id}
            photo={photo}
            index={index}
            prefersReducedMotion={prefersReducedMotion}
            onSelect={setSelectedIndex}
            onBecomeActive={setActiveChapter}
          />
        ))}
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
