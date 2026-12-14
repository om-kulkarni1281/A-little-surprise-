import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useJourney } from '../context/JourneyContext';
import { FloatingParticles } from './FloatingParticles';
import { HeartProgress } from './HeartProgress';
import { MusicControl } from './MusicControl';

interface RomanticLayoutProps {
  children: React.ReactNode;
}

export const RomanticLayout: React.FC<RomanticLayoutProps> = ({ children }) => {
  const { currentPage, goBack } = useJourney();

  return (
    <div className="relative isolate flex min-h-dvh flex-col">
      {/* Shared Dreamy Background */}
      <div
        className="romantic-bg-layer"
        style={{
          backgroundImage: "url('/assets/images/birthday-background.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
        }}
        aria-hidden="true"
      />
      <div className="romantic-bg-overlay" aria-hidden="true" />
      <FloatingParticles />

      {/* Top Navigation & Progress Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="flex min-w-[76px] items-center">
          {currentPage > 1 && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go to previous page"
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-pink-100 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-pink-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Back</span>
            </button>
          )}
        </div>

        <HeartProgress />

        <div className="flex min-w-[76px] items-center justify-end">
          <MusicControl />
        </div>
      </header>

      {/* Main Page Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
};
