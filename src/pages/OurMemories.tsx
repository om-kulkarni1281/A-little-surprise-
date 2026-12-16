import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT } from '../data/content';

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const photos = PAGE_4_CONTENT.photos;

  return (
    <section
      aria-label="Our Beautiful Memories"
      className="mx-auto flex w-full max-w-4xl flex-col items-center"
    >
      <div className="mb-8 text-center">
        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_4_CONTENT.heading}
        </h1>
        <p className="mt-2 text-sm text-pink-100/90 sm:text-base">
          {PAGE_4_CONTENT.subtitle}
        </p>
      </div>

      {/* Centered Gallery Container: 2-col on mobile, 3-col on desktop with 7th centered */}
      <div className="grid w-full grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 md:gap-7">
        {photos.map((photo, index) => {
          const isSeventh = index === photos.length - 1;
          return (
            <div
              key={photo.id}
              className={
                isSeventh
                  ? 'col-span-2 flex justify-center md:col-span-3'
                  : 'flex justify-center'
              }
            >
              <Tilt3DCard
                maxTilt={6}
                className={
                  isSeventh
                    ? 'w-[calc(50%-0.5rem)] max-w-[260px] md:w-full md:max-w-[265px]'
                    : 'w-full max-w-[265px]'
                }
              >
                <motion.button
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -4, scale: 1.03, rotate: 0 }}
                  style={{ rotate: `${photo.rotation}deg` }}
                  className="polaroid-frame group relative w-full cursor-pointer text-left transition-shadow hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-pink-400"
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
              </Tilt3DCard>
            </div>
          );
        })}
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
