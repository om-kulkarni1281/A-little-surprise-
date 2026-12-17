import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { RomanticLayout } from './components/RomanticLayout';
import { SecretEntrance } from './components/SecretEntrance';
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
  const { entranceUnlocked, currentPage } = useJourney();

  const renderPage = () => {
    if (!entranceUnlocked && currentPage === 1) {
      return <SecretEntrance />;
    }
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
      <div style={{ perspective: '1200px' }} className="w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={entranceUnlocked ? currentPage : 'secret-entrance'}
            initial={{ opacity: 0, y: 18, scale: 0.97, rotateX: 4 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: -14, scale: 0.98, rotateX: -3 }}
            transition={{ duration: 0.38, ease: 'easeOut' }}
            className="w-full"
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </div>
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
