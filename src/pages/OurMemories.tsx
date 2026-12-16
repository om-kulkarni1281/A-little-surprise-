import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { MemoryPhoto, PAGE_4_CONTENT } from '../data/content';

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const photos = PAGE_4_CONTENT.photos;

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
          <div className="col-span-3 flex flex-col items-center gap-8 pt-4">
            {renderPolaroid(photos[1], 1, { className: 'w-full max-w-[205px]' })}
            {renderPolaroid(photos[2], 2, {
              className: 'w-full max-w-[205px] -translate-x-2',
            })}
          </div>

          <div className="col-span-6 flex justify-center">
            {renderPolaroid(photos[0], 0, {
              featured: true,
              className: 'w-full max-w-[300px]',
            })}
          </div>

          <div className="col-span-3 flex flex-col items-center gap-8 pb-4">
            {renderPolaroid(photos[3], 3, {
              className: 'w-full max-w-[205px] translate-x-2',
            })}
            {renderPolaroid(photos[4], 4, { className: 'w-full max-w-[205px]' })}
          </div>
        </div>

        <div className="flex w-full items-center justify-center gap-12">
          {renderPolaroid(photos[5], 5, {
            className: 'w-[210px] -translate-y-1',
          })}
          {renderPolaroid(photos[6], 6, {
            className: 'w-[210px] translate-y-2',
          })}
        </div>
      </div>

      {/* Mobile & Tablet Scrapbook Layout */}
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

      {/* Full-Screen 3D Lightbox Modal */}
      <PhotoLightbox
        photos={photos}
        selectedIndex={selectedIndex}
        onSelectIndex={setSelectedIndex}
      />
    </section>
  );
};
