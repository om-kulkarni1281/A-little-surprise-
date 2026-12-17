import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  maxTilt = 6,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isPointerHoveringRef = useRef(false);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (isPointerHoveringRef.current) return;
      if (e.gamma === null || e.beta === null) return;
      const clampedGamma = Math.max(-18, Math.min(18, e.gamma)) / 18;
      const clampedBeta = Math.max(-18, Math.min(18, e.beta - 45)) / 18;
      setTilt({
        rotateX: Number((-clampedBeta * maxTilt).toFixed(2)),
        rotateY: Number((clampedGamma * maxTilt).toFixed(2)),
      });
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () =>
      window.removeEventListener('deviceorientation', handleOrientation, true);
  }, [prefersReducedMotion, maxTilt]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    isPointerHoveringRef.current = true;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-py * maxTilt * 2).toFixed(2)),
      rotateY: Number((px * maxTilt * 2).toFixed(2)),
    });
  };

  const resetTilt = () => {
    isPointerHoveringRef.current = false;
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <div style={{ perspective: '1000px' }} className={className}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        animate={
          prefersReducedMotion
            ? undefined
            : { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
        }
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        style={{ transformStyle: 'preserve-3d' }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
};
