import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const FLOATING_ITEMS = [
  { id: 1, left: '8%', size: 14, duration: 9, delay: 0, type: 'heart' as const },
  { id: 2, left: '19%', size: 8, duration: 11, delay: 1.5, type: 'sparkle' as const },
  { id: 3, left: '32%', size: 12, duration: 10, delay: 3.1, type: 'heart' as const },
  { id: 4, left: '54%', size: 9, duration: 12, delay: 0.8, type: 'sparkle' as const },
  { id: 5, left: '68%', size: 15, duration: 9.5, delay: 2.2, type: 'heart' as const },
  { id: 6, left: '81%', size: 10, duration: 11.5, delay: 4.0, type: 'sparkle' as const },
  { id: 7, left: '91%', size: 13, duration: 10.5, delay: 1.1, type: 'heart' as const },
];

export const FloatingParticles: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
      aria-hidden="true"
    >
      {FLOATING_ITEMS.map((item) => (
        <motion.div
          key={item.id}
          style={{ left: item.left, bottom: '-24px' }}
          animate={{
            y: ['0vh', '-108vh'],
            x: [0, item.id % 2 === 0 ? 18 : -18, 0],
            opacity: [0, 0.65, 0.45, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute"
        >
          {item.type === 'heart' ? (
            <svg
              width={item.size}
              height={item.size}
              viewBox="0 0 24 24"
              fill="rgba(251, 182, 206, 0.55)"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <div
              style={{
                width: item.size,
                height: item.size,
              }}
              className="rounded-full bg-amber-200/50 blur-[1px] shadow-[0_0_10px_rgba(253,230,138,0.65)]"
            />
          )}
        </motion.div>
      ))}
    </div>
  );
};
