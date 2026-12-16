import React from 'react';

const HEART_INDICES = [0, 1, 2, 3] as const;

export const HeartProgress: React.FC = () => {
  return (
    <div
      className="glass-pill inline-flex items-center gap-2.5 rounded-full px-4 py-2"
      role="group"
      aria-label="Love quiz decorative hearts"
    >
      {HEART_INDICES.map((idx) => (
        <div key={idx} className="flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 sm:h-6 sm:w-6"
            aria-hidden="true"
          >
            <path
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
              fill="transparent"
              stroke="rgba(251, 207, 232, 0.7)"
              strokeWidth={1.8}
            />
          </svg>
        </div>
      ))}
    </div>
  );
};
