import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { MemoryPhoto, PAGE_4_CONTENT } from '../data/content';

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const photos = PAGE_4_CONTENT.photos;

  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  const showPrev = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
  };

  const showNext = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((selectedIndex + 1) % photos.length);
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) =>
          idx === null ? null : (idx - 1 + photos.length) % photos.length
        );
      }
      if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) => (idx === null ? null : (idx + 1) % photos.length));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex, photos.length]);

  const renderPolaroid = (
    photo: MemoryPhoto,
    index: number,
    options?: { featured?: boolean; className?: string }
  ) => {
    const featured = options?.featured ?? false;
    return (
      <Tilt3DCard
        key={photo.id}
        maxTilt={featured ? 6 : 7}
        className={options?.className ?? ''}
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -5, 0] }}
          transition={{
            duration: 3.6 + (index % 3) * 0.45,
            delay: (index % 4) * 0.25,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <motion.button
            type="button"
            onClick={() => setSelectedIndex(index)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            whileHover={{ scale: 1.04, rotate: 0, zIndex: 10 }}
            style={{ rotate: `${photo.rotation}deg` }}
            className={`polaroid-frame group relative w-full cursor-pointer text-left transition-shadow hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-pink-400 ${
              featured ? 'ring-1 ring-amber-200/40' : ''
            }`}
          >
            {/* Subtle washi-tape accent */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 rotate-1 rounded-[2px] bg-pink-200/55 shadow-sm backdrop-blur-[2px]"
            />

            <div className="aspect-[5/6] w-full overflow-hidden rounded-sm bg-purple-950">
              <img
                src={photo.src}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>

            <p
              className={`font-handwritten mt-2.5 line-clamp-2 text-center leading-snug text-rose-950 ${
                featured ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
              }`}
            >
              {photo.caption}
            </p>
          </motion.button>
        </motion.div>
      </Tilt3DCard>
    );
  };

  return (
    <section
      aria-label="Our Beautiful Memories"
      className="mx-auto flex w-full max-w-5xl flex-col items-center"
    >
      <div className="mb-8 text-center">
        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_4_CONTENT.heading}
        </h1>
        <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
          {PAGE_4_CONTENT.subtitle}
        </p>
      </div>

      {/* Desktop Asymmetric Scrapbook Constellation (1 Featured Center + 6 Surrounding) */}
      <div className="hidden w-full flex-col items-center gap-8 lg:flex">
        <div className="grid w-full grid-cols-12 items-center gap-6">
          {/* Left Pair */}
          <div className="col-span-3 flex flex-col items-center gap-8 pt-4">
            {renderPolaroid(photos[1], 1, { className: 'w-full max-w-[205px]' })}
            {renderPolaroid(photos[2], 2, {
              className: 'w-full max-w-[205px] -translate-x-2',
            })}
          </div>

          {/* Featured Central Photograph */}
          <div className="col-span-6 flex justify-center">
            {renderPolaroid(photos[0], 0, {
              featured: true,
              className: 'w-full max-w-[300px]',
            })}
          </div>

          {/* Right Pair */}
          <div className="col-span-3 flex flex-col items-center gap-8 pb-4">
            {renderPolaroid(photos[3], 3, {
              className: 'w-full max-w-[205px] translate-x-2',
            })}
            {renderPolaroid(photos[4], 4, { className: 'w-full max-w-[205px]' })}
          </div>
        </div>

        {/* Bottom Balanced Pair */}
        <div className="flex w-full items-center justify-center gap-12">
          {renderPolaroid(photos[5], 5, {
            className: 'w-[210px] -translate-y-1',
          })}
          {renderPolaroid(photos[6], 6, {
            className: 'w-[210px] translate-y-2',
          })}
        </div>
      </div>

      {/* Mobile & Tablet Scrapbook Layout (Featured Top + 2-Column Staggered Grid) */}
      <div className="flex w-full flex-col items-center gap-6 lg:hidden">
        {renderPolaroid(photos[0], 0, {
          featured: true,
          className: 'w-full max-w-[260px]',
        })}

        <div className="grid w-full grid-cols-2 gap-4 sm:gap-6">
          {photos.slice(1).map((photo, idx) =>
            renderPolaroid(photo, idx + 1, {
              className: idx % 2 === 1 ? 'translate-y-2' : '',
            })
          )}
        </div>
      </div>

      {/* Next Surprise CTA */}
      <div className="mt-10">
        <button
          type="button"
          onClick={() => goToPage(5)}
          className="cta-glow-btn cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
        >
          {PAGE_4_CONTENT.nextLabel}
        </button>
      </div>

      {/* 3D Animated Photo Lightbox Modal (portaled to body so it sits above header) */}
      {createPortal(
        <AnimatePresence>
          {selectedPhoto && (
            <motion.div
              key="memories-lightbox"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              style={{ perspective: '1200px' }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-label={selectedPhoto.caption}
              onClick={() => setSelectedIndex(null)}
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex(null);
                }}
                aria-label="Close photo lightbox"
                className="fixed right-4 top-4 z-[110] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-pink-300"
              >
                <X className="h-5 w-5" />
              </button>

              <motion.div
                initial={{ opacity: 0, scale: 0.86, y: 24, rotateX: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 16, rotateX: -8 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className="relative flex max-h-[92dvh] w-full max-w-lg flex-col items-center"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="polaroid-frame w-full max-w-sm sm:max-w-md">
                  <div className="aspect-[5/6] w-full overflow-hidden rounded-sm bg-purple-950">
                    <img
                      src={selectedPhoto.src}
                      alt={selectedPhoto.caption}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="font-handwritten mt-3 text-center text-xl text-rose-950 sm:text-2xl">
                    {selectedPhoto.caption}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous memory"
                    className="glass-pill flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/20"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <span className="text-xs font-medium text-pink-100">
                    {(selectedIndex ?? 0) + 1} / {photos.length}
                  </span>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next memory"
                    className="glass-pill flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-white transition hover:bg-white/20"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </section>
  );
};
