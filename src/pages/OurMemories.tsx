import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT } from '../data/content';

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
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

      {/* Responsive Polaroid Photo Wall (2-col on mobile, asymmetrical multi-col on desktop) */}
      <div className="grid w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, index) => (
          <motion.button
            key={photo.id}
            type="button"
            onClick={() => setSelectedIndex(index)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            whileHover={{ scale: 1.04, rotate: 0, zIndex: 10 }}
            style={{ rotate: `${photo.rotation}deg` }}
            className={`polaroid-frame group relative cursor-pointer text-left transition-shadow hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-pink-400 ${
              index % 2 === 1 ? 'md:translate-y-3' : ''
            }`}
          >
            <div className="aspect-[5/6] w-full overflow-hidden rounded-sm bg-purple-950">
              <img
                src={photo.src}
                alt={photo.caption}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <p className="font-handwritten mt-2.5 line-clamp-2 text-center text-base leading-snug text-rose-950 sm:text-lg">
              {photo.caption}
            </p>
          </motion.button>
        ))}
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

      {/* Photo Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.caption}
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close photo lightbox"
              className="absolute -top-3 right-0 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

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
                className="glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/20"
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
                className="glass-pill flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/20"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
