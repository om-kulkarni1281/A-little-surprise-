import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface MiniGalleryPhoto {
  id: string;
  src: string;
  caption: string;
}

interface MiniGallery3DProps {
  photos: MiniGalleryPhoto[];
}

const DUST_PARTICLES = [
  { id: 1, left: '12%', top: '18%', delay: 0.1 },
  { id: 2, left: '84%', top: '22%', delay: 0.8 },
  { id: 3, left: '24%', top: '76%', delay: 1.4 },
  { id: 4, left: '78%', top: '72%', delay: 0.5 },
  { id: 5, left: '50%', top: '10%', delay: 1.1 },
];

export const MiniGallery3D: React.FC<MiniGallery3DProps> = ({ photos }) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const count = photos.length;
  const angleStep = 360 / count;

  const [rotationY, setRotationY] = useState(0);
  const [parallaxX, setParallaxX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [typedCaption, setTypedCaption] = useState('');
  const [radius, setRadius] = useState(225);

  const dragRef = useRef({ active: false, startX: 0, startRot: 0, moved: 0 });
  const rotRef = useRef(0);
  const typeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const updateRadius = () => {
      setRadius(window.innerWidth < 520 ? 158 : 225);
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  const setRot = (val: number) => {
    rotRef.current = val;
    setRotationY(val);
  };

  // Character-by-character caption reveal in foreground viewer
  useEffect(() => {
    if (typeTimerRef.current !== null) {
      window.clearTimeout(typeTimerRef.current);
      typeTimerRef.current = null;
    }

    if (selectedIndex === null) {
      setTypedCaption('');
      return;
    }

    const full = photos[selectedIndex].caption;
    if (prefersReducedMotion) {
      setTypedCaption(full);
      return;
    }

    setTypedCaption('');
    let i = 0;
    const step = () => {
      i += 1;
      setTypedCaption(full.slice(0, i));
      if (i < full.length) {
        typeTimerRef.current = window.setTimeout(step, 32);
      }
    };
    typeTimerRef.current = window.setTimeout(step, 180);

    return () => {
      if (typeTimerRef.current !== null) {
        window.clearTimeout(typeTimerRef.current);
        typeTimerRef.current = null;
      }
    };
  }, [selectedIndex, photos, prefersReducedMotion]);

  const normalizedAngle = (((-rotationY % 360) + 360) % 360);
  const activeIndex = Math.round(normalizedAngle / angleStep) % count;

  const rotateTo = (idx: number) => {
    const target = -idx * angleStep;
    const current = rotRef.current;
    const diff = ((((target - current) % 360) + 540) % 360) - 180;
    setRot(current + diff);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (selectedIndex !== null) return;
    if (Math.abs(e.deltaY) < 2 && Math.abs(e.deltaX) < 2) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    setRot(rotRef.current - delta * 0.18);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedIndex !== null) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startRot: rotRef.current,
      moved: 0,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!prefersReducedMotion && selectedIndex === null) {
      const rect = e.currentTarget.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setParallaxX(-ny * 8);
    }
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(dx));
    setRot(dragRef.current.startRot + dx * 0.42);
  };

  const endDrag = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleSelectPhoto = (idx: number) => {
    if (dragRef.current.moved > 8) return;
    rotateTo(idx);
    setSelectedIndex(idx);
  };

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Curved 3D Circular Gallery Stage */}
      <div
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        style={{ perspective: '1050px', touchAction: 'pan-y' }}
        className={`relative flex h-[270px] w-full select-none items-center justify-center overflow-hidden rounded-2xl border border-pink-200/15 bg-[radial-gradient(circle_at_50%_48%,rgba(190,24,93,0.22),rgba(24,8,34,0.72)_70%)] transition duration-300 sm:h-[310px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        } ${selectedIndex !== null ? 'blur-[3px] brightness-50' : ''}`}
      >
        {/* Subtle Floating Dust Particles */}
        {!prefersReducedMotion &&
          DUST_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              style={{ left: p.left, top: p.top }}
              animate={{ y: [0, -10, 0], opacity: [0.2, 0.75, 0.2] }}
              transition={{ duration: 3.8, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_rgba(253,230,138,0.85)]"
            />
          ))}

        {/* Rose-Gold Floor Reflection Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-1/2 h-10 w-[72%] -translate-x-1/2 rounded-[50%] bg-gradient-to-r from-pink-500/20 via-amber-200/25 to-purple-500/20 blur-lg"
        />

        {/* 3D Ring */}
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(-${radius}px) rotateX(${parallaxX}deg) rotateY(${rotationY}deg)`,
            transition: isDragging
              ? 'none'
              : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {photos.map((photo, idx) => {
            const cardAngle = idx * angleStep;
            const relRad = ((cardAngle + rotationY) * Math.PI) / 180;
            const facing = Math.cos(relRad);
            const isFront = idx === activeIndex;
            const opacity = Math.max(0.32, 0.5 + facing * 0.5);

            return (
              <motion.div
                key={photo.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 0.72 }
                }
                animate={{ opacity, scale: 1 }}
                transition={{
                  opacity: { duration: 0.35, delay: idx * 0.06 },
                  scale: { duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] },
                }}
                style={{
                  transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                  transformStyle: 'preserve-3d',
                }}
                className="absolute"
              >
                <button
                  type="button"
                  onClick={() => handleSelectPhoto(idx)}
                  aria-label={`View gallery photo ${idx + 1}: ${photo.caption}`}
                  className={`group relative block w-[132px] cursor-pointer overflow-hidden rounded-xl border bg-[#fffaf6]/95 p-1.5 transition duration-300 focus-visible:outline-2 focus-visible:outline-pink-300 sm:w-[162px] sm:p-2 ${
                    isFront
                      ? 'border-amber-200/75 shadow-[0_18px_36px_rgba(0,0,0,0.65),0_0_20px_rgba(244,114,182,0.35)]'
                      : 'border-pink-100/35 shadow-[0_12px_24px_rgba(0,0,0,0.5)]'
                  }`}
                >
                  <div className="relative aspect-[5/6] w-full overflow-hidden rounded-lg bg-[#24102b]">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      draggable={false}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    {/* Subtle light reflection */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/8 to-white/22"
                    />
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Controls & Indicator */}
      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => rotateTo((activeIndex - 1 + count) % count)}
          aria-label="Rotate mini gallery previous"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-pink-200/30 bg-white/10 text-pink-100 transition hover:bg-white/20"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <span className="text-[11px] font-semibold tracking-widest text-amber-200">
          0{activeIndex + 1} / 0{count}
        </span>

        <button
          type="button"
          onClick={() => rotateTo((activeIndex + 1) % count)}
          aria-label="Rotate mini gallery next"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-pink-200/30 bg-white/10 text-pink-100 transition hover:bg-white/20"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-1 text-[11px] text-pink-100/65">
        Scroll, drag or tap a photo to zoom ✨
      </p>

      {/* Foreground Cinematic Photo Viewer */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            key="mini-gallery-viewer"
            initial={{ opacity: 0, scale: 0.86, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 10 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl bg-[#180723]/92 p-3 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Close photo viewer"
              className="absolute top-2.5 right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative overflow-hidden rounded-xl border border-amber-200/45 bg-[#fffaf6] p-1.5 shadow-[0_22px_50px_rgba(0,0,0,0.7)]">
              <img
                src={photos[selectedIndex].src}
                alt={photos[selectedIndex].caption}
                className="max-h-[215px] w-auto max-w-full rounded-lg object-contain sm:max-h-[245px]"
              />
            </div>

            <p className="font-handwritten mt-2.5 min-h-[1.75rem] max-w-md text-center text-lg text-amber-100 sm:text-xl">
              {typedCaption}
            </p>

            <div className="mt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setSelectedIndex((selectedIndex - 1 + count) % count)
                }
                aria-label="Previous photo"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/22"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs text-pink-100/85">
                {selectedIndex + 1} / {count}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIndex((selectedIndex + 1) % count)}
                aria-label="Next photo"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/22"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
