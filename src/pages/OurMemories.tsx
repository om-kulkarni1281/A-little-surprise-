import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, RotateCw, Sparkles } from 'lucide-react';
import { PhotoLightbox } from '../components/PhotoLightbox';
import { useJourney } from '../context/JourneyContext';
import { PAGE_4_CONTENT } from '../data/content';

const AMBIENT_ACCENTS = [
  { id: 1, left: '8%', top: '18%', type: 'sparkle', delay: 0, duration: 3.4 },
  { id: 2, left: '90%', top: '22%', type: 'heart', delay: 0.8, duration: 4.1 },
  { id: 3, left: '14%', top: '76%', type: 'heart', delay: 1.4, duration: 4.4 },
  { id: 4, left: '86%', top: '74%', type: 'sparkle', delay: 0.5, duration: 3.8 },
];

export const OurMemories: React.FC = () => {
  const { goToPage } = useJourney();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const photos = PAGE_4_CONTENT.photos;
  const count = photos.length;
  const angleStep = 360 / count;

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [rotationY, setRotationY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isSnapping, setIsSnapping] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [autoRotate, setAutoRotate] = useState(!prefersReducedMotion);
  const [radius, setRadius] = useState(340);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const snapTimerRef = useRef<number | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startRotation: 0,
    movedDistance: 0,
  });
  const rotationRef = useRef(0);

  const updateRotation = useCallback(
    (next: number | ((prev: number) => number)) => {
      setRotationY((prev) => {
        const resolved = typeof next === 'function' ? next(prev) : next;
        rotationRef.current = resolved;
        return resolved;
      });
    },
    []
  );

  useEffect(() => {
    return () => {
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
    };
  }, []);

  // Responsive 3D carousel radius so cards stay prominent without horizontal overflow
  useEffect(() => {
    const updateRadius = () => {
      const vw = window.innerWidth;
      if (vw < 420) {
        setRadius(205);
      } else if (vw < 640) {
        setRadius(245);
      } else if (vw < 1024) {
        setRadius(315);
      } else {
        setRadius(375);
      }
    };
    updateRadius();
    window.addEventListener('resize', updateRadius);
    return () => window.removeEventListener('resize', updateRadius);
  }, []);

  // Continuous slow 3D rotation when idle and modal is closed
  useEffect(() => {
    if (
      prefersReducedMotion ||
      !autoRotate ||
      isDragging ||
      isSnapping ||
      isHovered ||
      selectedIndex !== null
    ) {
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      updateRotation((prev) => prev - dt * 11.5);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, autoRotate, isDragging, isSnapping, isHovered, selectedIndex, updateRotation]);

  // Compute front-most memory index from current rotationY
  const normalizedAngle = (((-rotationY % 360) + 360) % 360);
  const activeIndex = Math.round(normalizedAngle / angleStep) % count;

  const rotateToIndex = useCallback(
    (index: number) => {
      const targetBase = -index * angleStep;
      const current = rotationRef.current;
      // Find shortest angular path
      const diff = ((((targetBase - current) % 360) + 540) % 360) - 180;
      setIsSnapping(true);
      updateRotation(current + diff);
      if (snapTimerRef.current !== null) {
        window.clearTimeout(snapTimerRef.current);
      }
      snapTimerRef.current = window.setTimeout(() => {
        setIsSnapping(false);
      }, 560);
    },
    [angleStep, updateRotation]
  );

  const handleStep = (dir: -1 | 1) => {
    const nextIdx = (activeIndex + dir + count) % count;
    rotateToIndex(nextIdx);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (selectedIndex !== null) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startRotation: rotationRef.current,
      movedDistance: 0,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active) return;
    const dx = e.clientX - dragStateRef.current.startX;
    dragStateRef.current.movedDistance = Math.max(
      dragStateRef.current.movedDistance,
      Math.abs(dx)
    );
    updateRotation(dragStateRef.current.startRotation + dx * 0.35);
  };

  const endDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
  };

  const handleCardSelect = (index: number) => {
    if (dragStateRef.current.movedDistance > 8) return;
    rotateToIndex(index);
    setSelectedIndex(index);
  };

  return (
    <section
      aria-label="Our Memory Lane"
      className="relative mx-auto flex w-full max-w-6xl flex-col items-center overflow-x-clip text-center"
    >
      {/* Subtle Golden Particles & Floating Hearts */}
      {!prefersReducedMotion && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {AMBIENT_ACCENTS.map((item) => (
            <motion.div
              key={item.id}
              style={{ left: item.left, top: item.top }}
              animate={{
                y: [0, -12, 0],
                opacity: [0.3, 0.85, 0.3],
                scale: [0.9, 1.12, 0.9],
              }}
              transition={{
                duration: item.duration,
                delay: item.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute"
            >
              {item.type === 'sparkle' ? (
                <Sparkles className="h-3.5 w-3.5 text-amber-200/80" />
              ) : (
                <Heart className="h-3.5 w-3.5 fill-pink-300/45 text-pink-200/80" />
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Heading & Subtitle */}
      <motion.div
        initial={prefersReducedMotion ? undefined : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 flex w-full flex-col items-center px-2 pt-1 pb-2"
      >
        <h1 className="font-handwritten glow-pink-text max-w-3xl text-4xl leading-tight font-bold text-cream sm:text-5xl lg:text-6xl">
          {PAGE_4_CONTENT.introQuote}
        </h1>
        <p className="font-serif-romantic mt-1.5 max-w-lg text-base text-pink-100/90 italic sm:text-xl">
          {PAGE_4_CONTENT.subtitle}
        </p>
      </motion.div>

      {/* Active Memory Indicator Pill */}
      <div
        className="glass-pill relative z-10 mt-2 mb-3 inline-flex items-center gap-3 rounded-full px-4 py-1.5"
        aria-label={`Memory ${activeIndex + 1} of ${count}`}
      >
        <span className="text-xs font-bold tracking-wider text-amber-200">
          0{activeIndex + 1} / 0{count}
        </span>
        <div className="flex items-center gap-1.5">
          {photos.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => rotateToIndex(idx)}
              aria-label={`Focus memory ${idx + 1}`}
              className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'w-5 bg-pink-400 shadow-[0_0_8px_rgba(244,114,182,0.85)]'
                  : 'w-2 bg-white/30 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>

      {/* 3D Rotating Carousel Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          perspective: '1350px',
          touchAction: 'pan-y',
        }}
        className={`relative z-10 my-2 flex h-[340px] w-full select-none items-center justify-center sm:h-[400px] md:h-[430px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Ambient Floor Reflection Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-1/2 h-14 w-[78%] max-w-xl -translate-x-1/2 rounded-[50%] bg-gradient-to-r from-pink-500/15 via-amber-200/20 to-purple-500/15 blur-xl"
        />

        {/* 3D Ring */}
        <div
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(-${radius}px) rotateY(${rotationY}deg)`,
            transition: isSnapping
              ? 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)'
              : 'none',
          }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {photos.map((photo, index) => {
            const cardAngle = index * angleStep;
            // Compute how close this card is to facing front (-1 to 1)
            const relativeRad = ((cardAngle + rotationY) * Math.PI) / 180;
            const facing = Math.cos(relativeRad);
            const isFront = index === activeIndex;
            const opacity = Math.max(0.32, 0.55 + facing * 0.45);

            return (
              <div
                key={photo.id}
                style={{
                  transform: `rotateY(${cardAngle}deg) translateZ(${radius}px)`,
                  transformStyle: 'preserve-3d',
                  opacity,
                }}
                className="absolute flex items-center justify-center transition-opacity duration-300"
              >
                <button
                  type="button"
                  onClick={() => handleCardSelect(index)}
                  aria-label={`View memory ${index + 1}: ${photo.caption}`}
                  className={`group relative flex w-[176px] cursor-pointer flex-col overflow-hidden rounded-xl border bg-[#fffdf9]/95 p-2 text-left transition duration-300 focus-visible:outline-2 focus-visible:outline-pink-300 sm:w-[218px] sm:p-2.5 md:w-[240px] ${
                    isFront
                      ? 'border-amber-200/75 shadow-[0_24px_52px_rgba(10,2,18,0.72),0_0_24px_rgba(244,114,182,0.35)] hover:-translate-y-1.5 hover:scale-[1.03]'
                      : 'border-pink-100/40 shadow-[0_16px_34px_rgba(10,2,18,0.55)] hover:-translate-y-1'
                  }`}
                >
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-lg bg-purple-950/65 shadow-inner">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      draggable={false}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-2 left-2 rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200 backdrop-blur-sm">
                      {photo.dateLabel}
                    </span>
                  </div>
                  <p className="font-handwritten mt-2 line-clamp-2 text-center text-base leading-snug text-rose-950 sm:text-lg">
                    {photo.caption}
                  </p>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3D Carousel Controls */}
      <div className="relative z-10 mt-1 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => handleStep(-1)}
          aria-label="Rotate gallery previous"
          className="glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-pink-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-pink-300"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => setAutoRotate((prev) => !prev)}
          aria-label={autoRotate ? 'Pause 3D rotation' : 'Resume 3D rotation'}
          className="glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-pink-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-pink-300"
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoRotate && !isDragging && !isHovered && selectedIndex === null ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          <span>{autoRotate ? 'Spinning • Drag or Tap' : 'Paused • Drag or Tap'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleStep(1)}
          aria-label="Rotate gallery next"
          className="glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-pink-100 transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-pink-300"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Final Emotional Quote + Next Page CTA */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.15 }}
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
        onSelectIndex={setSelectedIndex}
      />
    </section>
  );
};
