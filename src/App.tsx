import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { RomanticLayout } from './components/RomanticLayout';
import { JourneyProvider, useJourney } from './context/JourneyContext';
import { BirthdayWelcome } from './pages/BirthdayWelcome';
import { ChooseGift } from './pages/ChooseGift';
import { CuteQuestion } from './pages/CuteQuestion';
import { FinalSurprise } from './pages/FinalSurprise';
import { LoveQuiz } from './pages/LoveQuiz';
import { MakeAWish } from './pages/MakeAWish';
import { OurMemories } from './pages/OurMemories';
import { SpecialMessage } from './pages/SpecialMessage';

const PageRouter: React.FC = () => {
  const { currentPage } = useJourney();

  const renderPage = () => {
    switch (currentPage) {
      case 1:
        return <BirthdayWelcome />;
      case 2:
        return <CuteQuestion />;
      case 3:
        return <ChooseGift />;
      case 4:
        return <OurMemories />;
      case 5:
        return <LoveQuiz />;
      case 6:
        return <SpecialMessage />;
      case 7:
        return <MakeAWish />;
      case 8:
        return <FinalSurprise />;
    }
  };

  return (
    <RomanticLayout>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="w-full"
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </RomanticLayout>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <JourneyProvider>
        <PageRouter />
      </JourneyProvider>
    </MotionConfig>
  );
}

export default App;
