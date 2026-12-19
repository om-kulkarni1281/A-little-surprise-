import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2, Pause, Play } from 'lucide-react';
import { PhotoLightbox } from './PhotoLightbox';

export interface MiniGalleryPhoto {
  id: string;
  src: string;
  caption: string;
}

interface MiniGallery3DProps {
  photos: MiniGalleryPhoto[];
}

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

const SPARKLES = [
  { id: 1, left: '6%', top: '14%', delay: 0.1 },
  { id: 2, left: '93%', top: '18%', delay: 0.9 },
  { id: 3, left: '14%', top: '82%', delay: 1.5 },
  { id: 4, left: '86%', top: '80%', delay: 0.4 },
];

export const MiniGallery3D: React.FC<MiniGallery3DProps> = ({ photos }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const count = photos.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(prefersReducedMotion);
  const [isCompact, setIsCompact] = useState(false);

  const dragRef = useRef({ active: false, startX: 0, moved: 0 });

  useEffect(() => {
    const update = () => setIsCompact(window.innerWidth < 640);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  // Gentle auto-rotation pausing on hover, pause toggle, or open lightbox
  useEffect(() => {
    if (prefersReducedMotion || isPaused || isHovered || lightboxIndex !== null) {
      return;
    }
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 3800);
    return () => window.clearInterval(id);
  }, [prefersReducedMotion, isPaused, isHovered, lightboxIndex, count]);

  const step = (dir: -1 | 1) => {
    setActiveIndex((prev) => (prev + dir + count) % count);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = { active: true, startX: e.clientX, moved: 0 };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.moved = e.clientX - dragRef.current.startX;
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    const dx = dragRef.current.moved;
    dragRef.current.active = false;
    if (Math.abs(dx) > 45) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > 20) {
      step(e.deltaX > 0 ? 1 : -1);
    }
  };

  const handleCardClick = (idx: number) => {
    if (Math.abs(dragRef.current.moved) > 12) return;
    if (idx === activeIndex) {
      setLightboxIndex(idx);
    } else {
      setActiveIndex(idx);
    }
  };

  return (
    <div
      className="relative flex w-full flex-col items-center"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Wide Cinematic 3D Curved Carousel Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        style={{ perspective: '1300px', touchAction: 'pan-y' }}
        className="relative flex h-[310px] w-full select-none items-center justify-center overflow-hidden rounded-2xl border border-pink-200/15 bg-[radial-gradient(ellipse_at_50%_52%,rgba(190,24,93,0.22),rgba(28,8,40,0.65)_68%,transparent_100%)] sm:h-[370px] md:h-[405px]"
      >
        {/* Subtle Floating Sparkles */}
        {!prefersReducedMotion &&
          SPARKLES.map((s) => (
            <motion.span
              key={s.id}
              style={{ left: s.left, top: s.top }}
              animate={{ opacity: [0.2, 0.78, 0.2], y: [0, -8, 0] }}
              transition={{ duration: 3.6, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_10px_rgba(253,230,138,0.85)]"
            />
          ))}

        {/* Warm Ground Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 h-14 w-[76%] -translate-x-1/2 rounded-[50%] bg-gradient-to-r from-pink-500/15 via-amber-200/24 to-purple-500/15 blur-xl"
        />

        {photos.map((photo, idx) => {
          const offset = getCircularOffset(idx, activeIndex, count);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;

          const spacing = isCompact ? 115 : 185;
          const x =
            abs === 0
              ? 0
              : Math.sign(offset) *
                (abs === 1 ? spacing : abs === 2 ? spacing * 1.72 : spacing * 2.15);
          const z = isCenter ? 60 : abs === 1 ? -40 : abs === 2 ? -135 : -210;
          const rotateY = isCenter ? 0 : offset < 0 ? Math.min(34, abs * 20) : Math.max(-34, -abs * 20);
          const scale = isCenter ? 1 : abs === 1 ? 0.8 : abs === 2 ? 0.64 : 0.5;
          const opacity = isCenter ? 1 : abs === 1 ? 0.86 : abs === 2 ? 0.56 : 0.24;
          const zIndex = 30 - abs * 6;

          return (
            <motion.div
              key={photo.id}
              initial={false}
              animate={{
                x,
                z,
                rotateY,
                scale,
                opacity: isCompact && abs > 1 ? 0 : opacity,
              }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.62,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                zIndex,
                transformStyle: 'preserve-3d',
              }}
              className="absolute"
            >
              <button
                type="button"
                onClick={() => handleCardClick(idx)}
                aria-label={
                  isCenter
                    ? `Open fullscreen memory ${idx + 1}: ${photo.caption}`
                    : `Focus memory ${idx + 1}: ${photo.caption}`
                }
                className={`group relative block w-[198px] cursor-pointer overflow-hidden rounded-2xl border bg-[#1c0829]/80 transition duration-300 focus-visible:outline-2 focus-visible:outline-pink-300 sm:w-[242px] md:w-[266px] ${
                  isCenter
                    ? 'border-amber-200/75 shadow-[0_24px_60px_rgba(0,0,0,0.72),0_0_32px_rgba(244,114,182,0.34)]'
                    : 'border-pink-100/25 shadow-[0_16px_38px_rgba(0,0,0,0.58)] hover:border-pink-200/50'
                }`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    draggable={false}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  {/* Subtle glass reflection */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/15"
                  />
                  {isCenter && (
                    <span className="absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white/90 opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Featured Photo Caption */}
      <motion.p
        key={photos[activeIndex].id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="font-handwritten glow-pink-text mt-4 max-w-xl text-center text-xl text-amber-100 sm:text-2xl"
      >
        {photos[activeIndex].caption}
      </motion.p>

      {/* Navigation Controls */}
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous gallery photo"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pink-200/35 bg-white/10 text-pink-100 transition hover:bg-white/20"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {photos.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Go to photo ${idx + 1}`}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-5 bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.85)]'
                  : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next gallery photo"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pink-200/35 bg-white/10 text-pink-100 transition hover:bg-white/20"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-label={isPaused ? 'Resume auto rotation' : 'Pause auto rotation'}
          className="ml-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pink-200/30 bg-white/8 text-pink-100/90 transition hover:bg-white/18"
        >
          {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Cinematic Fullscreen Lightbox */}
      <PhotoLightbox
        photos={photos}
        selectedIndex={lightboxIndex}
        onSelectIndex={(idx) => {
          setLightboxIndex(idx);
          if (idx !== null) setActiveIndex(idx);
        }}
      />
    </div>
  );
};
