import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface LightboxPhoto {
  id: string;
  src: string;
  caption: string;
}

interface PhotoLightboxProps {
  photos: LightboxPhoto[];
  selectedIndex: number | null;
  onSelectIndex: (index: number | null) => void;
}

export const PhotoLightbox: React.FC<PhotoLightboxProps> = ({
  photos,
  selectedIndex,
  onSelectIndex,
}) => {
  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  const showPrev = () => {
    if (selectedIndex === null) return;
    onSelectIndex((selectedIndex - 1 + photos.length) % photos.length);
  };

  const showNext = () => {
    if (selectedIndex === null) return;
    onSelectIndex((selectedIndex + 1) % photos.length);
  };

  useEffect(() => {
    if (selectedIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectIndex(null);
      if (e.key === 'ArrowLeft') {
        onSelectIndex((selectedIndex - 1 + photos.length) % photos.length);
      }
      if (e.key === 'ArrowRight') {
        onSelectIndex((selectedIndex + 1) % photos.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedIndex, photos.length, onSelectIndex]);

  return createPortal(
    <AnimatePresence>
      {selectedPhoto && (
        <motion.div
          key="photo-lightbox-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          style={{ perspective: '1200px' }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={selectedPhoto.caption}
          onClick={() => onSelectIndex(null)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectIndex(null);
            }}
            aria-label="Close photo lightbox"
            className="fixed right-4 top-4 z-[130] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 focus-visible:outline-2 focus-visible:outline-pink-300"
          >
            <X className="h-5 w-5" />
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.86, y: 24, rotateX: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16, rotateX: -8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            className="relative flex max-h-[92dvh] w-full max-w-md flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="polaroid-frame w-full">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedPhoto.id}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col items-center"
                >
                  <div className="flex w-full items-center justify-center overflow-hidden rounded-sm bg-purple-950/60">
                    <img
                      src={selectedPhoto.src}
                      alt={selectedPhoto.caption}
                      className="max-h-[65dvh] w-auto max-w-full object-contain"
                    />
                  </div>
                  <p className="font-handwritten mt-3 text-center text-xl text-rose-950 sm:text-2xl">
                    {selectedPhoto.caption}
                  </p>
                </motion.div>
              </AnimatePresence>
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
  );
};
