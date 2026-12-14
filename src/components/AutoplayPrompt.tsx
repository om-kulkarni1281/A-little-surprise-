import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, X } from 'lucide-react';
import { useJourney } from '../context/JourneyContext';

export const AutoplayPrompt: React.FC = () => {
  const {
    autoplayPromptVisible,
    acceptAutoplayPrompt,
    dismissAutoplayPrompt,
  } = useJourney();

  return (
    <AnimatePresence>
      {autoplayPromptVisible && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          role="dialog"
          aria-label="Background music prompt"
          className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
        >
          <div className="glass-card relative flex flex-col items-center rounded-2xl px-5 py-4 text-center">
            <button
              type="button"
              onClick={dismissAutoplayPrompt}
              aria-label="Dismiss music prompt"
              className="absolute right-2.5 top-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-pink-200/80 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>

            <div className="mb-1.5 flex items-center gap-1.5 text-amber-200">
              <Music className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wider uppercase">
                Music
              </span>
            </div>

            <p className="font-serif-romantic pr-4 text-lg font-medium text-cream">
              A little music to make your day special? 🎵
            </p>

            <button
              type="button"
              onClick={acceptAutoplayPrompt}
              className="cta-glow-btn mt-3 cursor-pointer rounded-full px-6 py-2 text-xs font-bold tracking-wide text-white sm:text-sm"
            >
              Play Our Song ❤️
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
