import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface DecorationProps {
  className?: string;
}

export const CuteTeddyIllustration: React.FC<DecorationProps> = ({
  className = 'w-16 h-16 sm:w-20 sm:h-20',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      className={`pointer-events-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full drop-shadow-[0_8px_16px_rgba(244,63,94,0.35)]"
      >
        {/* Ears */}
        <circle cx="33" cy="30" r="14" fill="#c08457" />
        <circle cx="33" cy="30" r="7.5" fill="#f9a8d4" />
        <circle cx="87" cy="30" r="14" fill="#c08457" />
        <circle cx="87" cy="30" r="7.5" fill="#f9a8d4" />
        {/* Head */}
        <circle cx="60" cy="44" r="28" fill="#d4956a" />
        {/* Body */}
        <ellipse cx="60" cy="88" rx="26" ry="24" fill="#c08457" />
        <ellipse cx="60" cy="89" rx="15" ry="15" fill="#fde8d7" />
        {/* Snout */}
        <ellipse cx="60" cy="50" rx="12" ry="9" fill="#fde8d7" />
        <ellipse cx="60" cy="47" rx="4.5" ry="3" fill="#4a1d1f" />
        <path
          d="M55 53 Q60 57 65 53"
          fill="none"
          stroke="#4a1d1f"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Eyes & Blush */}
        <circle cx="49" cy="40" r="3" fill="#2b1216" />
        <circle cx="71" cy="40" r="3" fill="#2b1216" />
        <circle cx="43" cy="47" r="4.5" fill="#fb7185" opacity="0.45" />
        <circle cx="77" cy="47" r="4.5" fill="#fb7185" opacity="0.45" />
        {/* Paws holding a little heart */}
        <circle cx="39" cy="84" r="9" fill="#d4956a" />
        <circle cx="81" cy="84" r="9" fill="#d4956a" />
        <path
          d="M60 95 C60 95 47 86 47 78 C47 73 51 70 55 70 C57.5 70 59.3 71.5 60 73 C60.7 71.5 62.5 70 65 70 C69 70 73 73 73 78 C73 86 60 95 60 95 Z"
          fill="#f43f5e"
        />
      </svg>
    </motion.div>
  );
};

export const RoseAccent: React.FC<DecorationProps> = ({
  className = 'w-10 h-10 sm:w-12 sm:h-12',
}) => {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <svg
        viewBox="0 0 80 80"
        className="h-full w-full drop-shadow-[0_6px_12px_rgba(244,63,94,0.4)]"
      >
        {/* Leaves */}
        <path d="M40 50 Q22 44 18 56 Q28 64 40 56 Z" fill="#15803d" />
        <path d="M40 50 Q58 44 62 56 Q52 64 40 56 Z" fill="#16a34a" />
        {/* Stem */}
        <path d="M40 50 L40 74" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
        {/* Rose Petals */}
        <circle cx="40" cy="34" r="18" fill="#be123c" />
        <circle cx="33" cy="32" r="11" fill="#e11d48" />
        <circle cx="47" cy="32" r="11" fill="#f43f5e" />
        <circle cx="40" cy="38" r="10" fill="#fb7185" />
        <path
          d="M35 31 Q40 26 45 31 Q43 37 37 36"
          fill="none"
          stroke="#ffe4e6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

export const FairyLightsGarland: React.FC<DecorationProps> = ({
  className = 'w-full h-10',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const bulbs = [14, 34, 54, 74, 94, 114, 134, 154, 174, 194];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden select-none ${className}`}
    >
      <svg viewBox="0 0 208 32" preserveAspectRatio="none" className="h-full w-full">
        <path
          d="M0 4 Q52 20 104 8 Q156 20 208 4"
          fill="none"
          stroke="rgba(253, 230, 138, 0.45)"
          strokeWidth="1.4"
        />
        {bulbs.map((x, idx) => {
          const y = idx % 2 === 0 ? 11 : 15;
          return (
            <motion.circle
              key={x}
              cx={x}
              cy={y}
              r="3.2"
              fill={idx % 2 === 0 ? '#fde68a' : '#fbcfe8'}
              animate={
                prefersReducedMotion
                  ? { opacity: 0.85 }
                  : { opacity: [0.5, 1, 0.55] }
              }
              transition={{
                duration: 2.2,
                delay: idx * 0.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                filter: 'drop-shadow(0 0 5px rgba(251, 191, 36, 0.85))',
              }}
            />
          );
        })}
      </svg>
    </div>
  );
};
