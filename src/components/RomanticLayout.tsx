import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useJourney } from '../context/JourneyContext';
import { FloatingParticles } from './FloatingParticles';
import { HeartProgress } from './HeartProgress';
import { RomanticCursor } from './RomanticCursor';

interface RomanticLayoutProps {
  children: React.ReactNode;
}

export const RomanticLayout: React.FC<RomanticLayoutProps> = ({ children }) => {
  const { currentPage, goBack } = useJourney();
  const prefersReducedMotion = useReducedMotion();
  const [bgParallax, setBgParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = Math.max(-18, Math.min(18, e.gamma)) / 36;
      const ny = Math.max(-18, Math.min(18, e.beta - 45)) / 36;
      setBgParallax({
        x: Number((-nx * 12).toFixed(1)),
        y: Number((-ny * 10).toFixed(1)),
      });
    };
    window.addEventListener('deviceorientation', handleOrientation, true);
    return () =>
      window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [prefersReducedMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    setBgParallax({
      x: Number((-nx * 12).toFixed(1)),
      y: Number((-ny * 10).toFixed(1)),
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative isolate flex min-h-screen flex-col overflow-x-clip"
    >
      {/* Shared Dreamy Background with subtle 3D depth parallax */}
      <motion.div
        animate={
          prefersReducedMotion
            ? undefined
            : { x: bgParallax.x, y: bgParallax.y, scale: 1.025 }
        }
        transition={{ type: 'spring', stiffness: 120, damping: 24 }}
        className="romantic-bg-layer"
        aria-hidden="true"
      />
      <div className="romantic-bg-overlay" aria-hidden="true" />
      <div className="editorial-grain" aria-hidden="true" />
      <FloatingParticles />
      <RomanticCursor />

      {/* Top Navigation & Page 5 Heart Indicator */}
      {currentPage > 1 && (
        <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 pt-4 sm:px-6 sm:pt-5">
          <div className="flex min-w-[76px] items-center">
            <button
              type="button"
              onClick={goBack}
              aria-label="Go to previous page"
              className="glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-pink-100 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-pink-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
          </div>

          {currentPage === 5 && <HeartProgress />}

          <div className="flex min-w-[76px] items-center justify-end">
            <span className="hidden text-[10px] font-semibold tracking-[0.22em] text-amber-200/75 uppercase sm:inline">
              Ch. 0{currentPage} / 08
            </span>
          </div>
        </header>
      )}

      {/* Main Page Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        <div className="my-auto w-full">{children}</div>
      </main>
    </div>
  );
};
