import React from 'react';
import { motion } from 'framer-motion';
import { useJourney } from '../context/JourneyContext';
import { PAGE_5_CONTENT } from '../data/content';

const TOTAL_HEARTS = PAGE_5_CONTENT.questions.length;
const HEART_INDICES = Array.from({ length: TOTAL_HEARTS }, (_, i) => i);

export const HeartProgress: React.FC = () => {
  const { quizQuestionIndex, quizCompleted } = useJourney();
  const filledCount = quizCompleted
    ? TOTAL_HEARTS
    : Math.min(TOTAL_HEARTS, quizQuestionIndex);

  return (
    <div
      className="glass-pill inline-flex items-center gap-2.5 rounded-full px-4 py-2"
      role="progressbar"
      aria-label="Love quiz progress"
      aria-valuemin={0}
      aria-valuemax={TOTAL_HEARTS}
      aria-valuenow={filledCount}
    >
      {HEART_INDICES.map((idx) => {
        const isFilled = idx < filledCount;
        return (
          <motion.div
            key={idx}
            initial={false}
            animate={
              isFilled
                ? {
                    scale: [1, 1.32, 1.04],
                    filter: [
                      'drop-shadow(0 0 2px rgba(244,63,94,0.4))',
                      'drop-shadow(0 0 11px rgba(244,63,94,0.95))',
                      'drop-shadow(0 0 6px rgba(236,72,153,0.7))',
                    ],
                  }
                : { scale: 1, filter: 'none' }
            }
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex items-center justify-center"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 sm:h-6 sm:w-6"
              aria-hidden="true"
            >
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={isFilled ? '#fb7185' : 'transparent'}
                stroke={isFilled ? '#fecdd3' : 'rgba(251, 207, 232, 0.7)'}
                strokeWidth={isFilled ? 1.5 : 1.8}
              />
            </svg>
          </motion.div>
        );
      })}
    </div>
  );
};
