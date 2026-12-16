import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Tilt3DCard } from '../components/Tilt3DCard';
import { useJourney } from '../context/JourneyContext';
import { PAGE_5_CONTENT } from '../data/content';

interface Offset {
  x: number;
  y: number;
}

export const LoveQuiz: React.FC = () => {
  const {
    quizQuestionIndex,
    quizCompleted,
    setQuizQuestionIndex,
    completeQuiz,
    goToPage,
  } = useJourney();

  const [decoyOffsets, setDecoyOffsets] = useState<Record<string, Offset>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isAdvancing, setIsAdvancing] = useState(false);

  const questions = PAGE_5_CONTENT.questions;
  const currentQuestion = questions[quizQuestionIndex] ?? questions[0];

  const dodgeOption = (optionId: string) => {
    setDecoyOffsets((prev) => {
      const current = prev[optionId] ?? { x: 0, y: 0 };
      const nextX = current.x >= 0 ? -36 - Math.round(Math.random() * 18) : 36 + Math.round(Math.random() * 18);
      const nextY = current.y >= 0 ? -12 - Math.round(Math.random() * 8) : 12 + Math.round(Math.random() * 8);
      return {
        ...prev,
        [optionId]: { x: nextX, y: nextY },
      };
    });
  };

  const handleCorrectSelect = () => {
    if (isAdvancing) return;
    setIsAdvancing(true);
    setFeedback(currentQuestion.correctFeedback);

    window.setTimeout(() => {
      setFeedback(null);
      setDecoyOffsets({});
      if (quizQuestionIndex + 1 >= questions.length) {
        completeQuiz();
      } else {
        setQuizQuestionIndex(quizQuestionIndex + 1);
      }
      setIsAdvancing(false);
    }, 1100);
  };

  return (
    <section
      aria-label="A Little Love Quiz"
      className="mx-auto flex w-full max-w-xl flex-col items-center"
    >
      <div className="mb-6 text-center">
        <h1 className="font-handwritten glow-pink-text text-4xl font-bold text-cream sm:text-5xl">
          {PAGE_5_CONTENT.heading}
        </h1>
        <p className="mt-1.5 text-sm text-pink-100/90 sm:text-base">
          {PAGE_5_CONTENT.subtitle}
        </p>
      </div>

      <Tilt3DCard maxTilt={3.5} className="w-full">
        <div
          style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
          className="glass-card relative w-full overflow-hidden rounded-3xl p-6 sm:p-8"
        >
        {quizCompleted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center py-6 text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="mb-4 text-5xl"
              aria-hidden="true"
            >
              💖
            </motion.div>
            <h2 className="font-handwritten glow-pink-text text-3xl font-bold text-cream sm:text-4xl">
              {PAGE_5_CONTENT.completedMessage}
            </h2>
            <button
              type="button"
              onClick={() => goToPage(6)}
              className="cta-glow-btn mt-8 cursor-pointer rounded-full px-9 py-3.5 text-sm font-bold tracking-wide text-white sm:text-base"
            >
              {PAGE_5_CONTENT.continueLabel}
            </button>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 28, rotateY: 8 }}
              animate={{ opacity: 1, x: 0, rotateY: 0 }}
              exit={{ opacity: 0, x: -28, rotateY: -8 }}
              transition={{ duration: 0.34, ease: 'easeOut' }}
            >
              {/* Question Counter & Mini Dots */}
              <div className="mb-5 flex items-center justify-between">
                <span className="rounded-full bg-pink-500/20 px-3 py-1 text-xs font-bold text-pink-200">
                  {quizQuestionIndex + 1}/{questions.length}
                </span>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {questions.map((q, idx) => (
                    <span
                      key={q.id}
                      className={`h-2 rounded-full transition-all ${
                        idx === quizQuestionIndex
                          ? 'w-5 bg-pink-400'
                          : idx < quizQuestionIndex
                            ? 'w-2 bg-rose-300'
                            : 'w-2 bg-white/25'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h2 className="font-serif-romantic mb-6 text-2xl font-semibold text-cream sm:text-3xl">
                {currentQuestion.question}
              </h2>

              {/* Answer Options */}
              <div className="relative flex flex-col gap-3.5">
                {currentQuestion.options.map((opt) => {
                  const offset = decoyOffsets[opt.id] ?? { x: 0, y: 0 };

                  if (opt.isCorrect) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={handleCorrectSelect}
                        disabled={isAdvancing}
                        className="relative z-20 flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-pink-200/35 bg-white/12 px-4 py-3.5 text-left text-sm font-semibold text-cream transition hover:border-pink-300 hover:bg-pink-500/25 focus-visible:outline-2 focus-visible:outline-pink-300 sm:text-base"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pink-500/30 text-xs font-bold text-pink-100">
                          {opt.label}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    );
                  }

                  return (
                    <motion.button
                      key={opt.id}
                      type="button"
                      animate={{ x: offset.x, y: offset.y }}
                      transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                      onMouseEnter={() => dodgeOption(opt.id)}
                      onTouchStart={(e) => {
                        e.preventDefault();
                        dodgeOption(opt.id);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        dodgeOption(opt.id);
                      }}
                      className="relative z-10 flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-pink-200/25 bg-white/10 px-4 py-3.5 text-left text-sm font-medium text-pink-100/95 select-none sm:text-base"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-pink-100">
                        {opt.label}
                      </span>
                      <span>{opt.text}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Positive Feedback Banner */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-5 rounded-2xl border border-rose-300/40 bg-rose-500/25 px-4 py-3 text-center text-sm font-semibold text-pink-50"
                  >
                    {feedback}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        )}
        </div>
      </Tilt3DCard>
    </section>
  );
};
