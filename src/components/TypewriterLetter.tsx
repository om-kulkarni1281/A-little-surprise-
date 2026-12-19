import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface TypewriterLetterProps {
  paragraphs: string[];
  isActive: boolean;
  onComplete: () => void;
}

export const TypewriterLetter: React.FC<TypewriterLetterProps> = ({
  paragraphs,
  isActive,
  onComplete,
}) => {
  const fullText = paragraphs.join('\n\n');
  const [displayedCount, setDisplayedCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const timerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (!isActive) {
      setDisplayedCount(0);
      setIsDone(false);
      return;
    }

    setDisplayedCount(0);
    setIsDone(false);

    let index = 0;

    const typeNext = () => {
      index += 1;
      setDisplayedCount(index);

      if (index >= fullText.length) {
        setIsDone(true);
        onCompleteRef.current();
        return;
      }

      const char = fullText[index - 1];
      const baseDelay = char === '\n' ? 140 : 35 + Math.floor(Math.random() * 21);
      timerRef.current = window.setTimeout(typeNext, baseDelay);
    };

    timerRef.current = window.setTimeout(typeNext, 380);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isActive, fullText]);

  const handleSkip = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setDisplayedCount(fullText.length);
    setIsDone(true);
    onCompleteRef.current();
  };

  const visibleText = fullText.slice(0, displayedCount);
  const visibleParagraphs = visibleText.split('\n\n');

  return (
    <div className="space-y-3 text-left">
      <div className="min-h-[170px] space-y-3">
        {visibleParagraphs.map((para, idx) => {
          const isLastVisible = idx === visibleParagraphs.length - 1;
          return (
            <p
              key={idx}
              className="font-serif-romantic whitespace-pre-wrap text-xl leading-relaxed text-pink-50/95"
            >
              {para}
              {isLastVisible && !isDone && (
                <motion.span
                  aria-hidden="true"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'linear' }}
                  className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-pink-200 align-baseline"
                />
              )}
            </p>
          );
        })}
      </div>

      {!isDone && (
        <div className="flex justify-start pt-1">
          <button
            type="button"
            onClick={handleSkip}
            className="cursor-pointer text-xs font-medium tracking-wide text-pink-200/75 underline decoration-pink-200/40 underline-offset-4 transition hover:text-pink-100"
          >
            Skip animation
          </button>
        </div>
      )}
    </div>
  );
};
