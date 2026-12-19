import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion, useSpring } from 'framer-motion';

export const RomanticCursor: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  const springConfig = { stiffness: 320, damping: 28, mass: 0.4 };
  const x = useSpring(-100, springConfig);
  const y = useSpring(-100, springConfig);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    const handleMove = (e: MouseEvent) => {
      setVisible(true);
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as HTMLElement | null;
      setIsInteractive(
        Boolean(target?.closest('button, a, [role="button"], .cursor-pointer'))
      );
    };

    const handleLeave = () => setVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [prefersReducedMotion, x, y]);

  if (!enabled || !visible) return null;

  return createPortal(
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      animate={{ scale: isInteractive ? 1.55 : 1, opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="pointer-events-none fixed left-0 top-0 z-[250] -translate-x-1/2 -translate-y-1/2"
    >
      <div className="h-7 w-7 rounded-full border border-amber-200/65 bg-pink-400/15 shadow-[0_0_16px_rgba(244,114,182,0.5)] backdrop-blur-[1px]" />
    </motion.div>,
    document.body
  );
};
