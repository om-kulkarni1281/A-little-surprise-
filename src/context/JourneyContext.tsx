import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { SITE_ASSETS } from '../data/content';

export type PageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ActiveTrack = 'romantic' | 'birthday';

interface PersistedState {
  currentPage: PageNumber;
  maxReachedPage: PageNumber;
  hearts: [boolean, boolean, boolean, boolean];
  openedGiftIds: string[];
  quizQuestionIndex: number;
  quizCompleted: boolean;
  envelopeOpened: boolean;
  candleBlown: boolean;
}

const STORAGE_KEY = 'birthday-surprise-journey-v1';

const DEFAULT_STATE: PersistedState = {
  currentPage: 1,
  maxReachedPage: 1,
  hearts: [false, false, false, false],
  openedGiftIds: [],
  quizQuestionIndex: 0,
  quizCompleted: false,
  envelopeOpened: false,
  candleBlown: false,
};

function parseHashPage(): PageNumber | null {
  const match = window.location.hash.match(/^#\/page\/([1-8])$/);
  if (!match) return null;
  return Number(match[1]) as PageNumber;
}

function loadInitialState(): PersistedState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed: PersistedState = raw
      ? { ...DEFAULT_STATE, ...JSON.parse(raw) }
      : DEFAULT_STATE;
    const hashPage = parseHashPage();
    if (hashPage && hashPage <= parsed.maxReachedPage) {
      return { ...parsed, currentPage: hashPage };
    }
    return parsed;
  } catch {
    return DEFAULT_STATE;
  }
}

interface JourneyContextValue extends PersistedState {
  goToPage: (page: PageNumber) => void;
  goBack: () => void;
  fillHeart: (index: 0 | 1 | 2 | 3) => void;
  markGiftOpened: (giftId: string) => void;
  setQuizQuestionIndex: (index: number) => void;
  completeQuiz: () => void;
  markEnvelopeOpened: () => void;
  markCandleBlown: () => void;
  resetJourney: () => void;
  // Persistent dual-track audio controls
  activeTrack: ActiveTrack;
  isPlayingAudio: boolean;
  isMuted: boolean;
  audioMissing: boolean;
  audioError: string | null;
  autoplayPromptVisible: boolean;
  acceptAutoplayPrompt: () => void;
  dismissAutoplayPrompt: () => void;
  playBirthdayAudio: () => void;
  toggleMute: () => void;
  togglePlayPause: () => void;
}

const JourneyContext = createContext<JourneyContextValue | null>(null);

export const JourneyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [activeTrack, setActiveTrack] = useState<ActiveTrack>(() =>
    loadInitialState().candleBlown ? 'birthday' : 'romantic'
  );
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioMissing, setAudioMissing] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [autoplayPromptVisible, setAutoplayPromptVisible] = useState(false);

  const romanticAudioRef = useRef<HTMLAudioElement | null>(null);
  const birthdayAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeTrackRef = useRef<ActiveTrack>(activeTrack);
  const hasMadeMusicChoiceRef = useRef(false);
  const fadeIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    activeTrackRef.current = activeTrack;
  }, [activeTrack]);

  // Persist journey state
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync URL hash with current page
  useEffect(() => {
    const targetHash = `#/page/${state.currentPage}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.currentPage]);

  // Support browser back/forward buttons without allowing skipping ahead
  useEffect(() => {
    const handleHashChange = () => {
      const hashPage = parseHashPage();
      if (!hashPage) return;
      setState((prev) => {
        const safePage =
          hashPage <= prev.maxReachedPage ? hashPage : prev.maxReachedPage;
        if (safePage === prev.currentPage) return prev;
        return { ...prev, currentPage: safePage };
      });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Initialize single persistent dual-track audio controller & attempt autoplay
  useEffect(() => {
    const romantic = new Audio(SITE_ASSETS.romanticAudio);
    romantic.loop = true;
    romantic.preload = 'auto';
    romantic.volume = 0.38;

    const birthday = new Audio(SITE_ASSETS.birthdayAudio);
    birthday.loop = true;
    birthday.preload = 'auto';
    birthday.volume = 0.65;

    const onRomanticPlay = () => {
      if (activeTrackRef.current === 'romantic') {
        setIsPlayingAudio(true);
        setAudioError(null);
      }
    };
    const onRomanticPause = () => {
      if (activeTrackRef.current === 'romantic') {
        setIsPlayingAudio(false);
      }
    };
    const onRomanticError = () => {
      if (activeTrackRef.current === 'romantic') {
        setIsPlayingAudio(false);
        setAudioError(
          `Romantic audio could not be loaded (${SITE_ASSETS.romanticAudio}).`
        );
      }
    };

    const onBirthdayPlay = () => {
      if (activeTrackRef.current === 'birthday') {
        setIsPlayingAudio(true);
        setAudioError(null);
        setAudioMissing(false);
      }
    };
    const onBirthdayPause = () => {
      if (activeTrackRef.current === 'birthday') {
        setIsPlayingAudio(false);
      }
    };
    const onBirthdayError = () => {
      if (activeTrackRef.current === 'birthday') {
        setAudioMissing(true);
        setIsPlayingAudio(false);
        setAudioError(
          `Birthday audio could not be loaded (${SITE_ASSETS.birthdayAudio}).`
        );
      }
    };

    romantic.addEventListener('play', onRomanticPlay);
    romantic.addEventListener('pause', onRomanticPause);
    romantic.addEventListener('error', onRomanticError);

    birthday.addEventListener('play', onBirthdayPlay);
    birthday.addEventListener('pause', onBirthdayPause);
    birthday.addEventListener('error', onBirthdayError);

    romanticAudioRef.current = romantic;
    birthdayAudioRef.current = birthday;

    // Attempt autoplay on initial load for romantic background music
    if (activeTrackRef.current === 'romantic') {
      const attempt = romantic.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch((err: unknown) => {
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError' && !hasMadeMusicChoiceRef.current) {
            setAutoplayPromptVisible(true);
          }
        });
      }
    }

    return () => {
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
      }
      romantic.pause();
      birthday.pause();
      romantic.removeEventListener('play', onRomanticPlay);
      romantic.removeEventListener('pause', onRomanticPause);
      romantic.removeEventListener('error', onRomanticError);
      birthday.removeEventListener('play', onBirthdayPlay);
      birthday.removeEventListener('pause', onBirthdayPause);
      birthday.removeEventListener('error', onBirthdayError);
    };
  }, []);

  const goToPage = useCallback((page: PageNumber) => {
    setState((prev) => ({
      ...prev,
      currentPage: page,
      maxReachedPage: page > prev.maxReachedPage ? page : prev.maxReachedPage,
    }));
  }, []);

  const goBack = useCallback(() => {
    setState((prev) => {
      if (prev.currentPage <= 1) return prev;
      return { ...prev, currentPage: (prev.currentPage - 1) as PageNumber };
    });
  }, []);

  const fillHeart = useCallback((index: 0 | 1 | 2 | 3) => {
    setState((prev) => {
      if (prev.hearts[index]) return prev;
      const nextHearts: [boolean, boolean, boolean, boolean] = [
        ...prev.hearts,
      ] as [boolean, boolean, boolean, boolean];
      nextHearts[index] = true;
      return { ...prev, hearts: nextHearts };
    });
  }, []);

  const markGiftOpened = useCallback((giftId: string) => {
    setState((prev) => {
      const already = prev.openedGiftIds.includes(giftId);
      const nextOpened = already
        ? prev.openedGiftIds
        : [...prev.openedGiftIds, giftId];
      const nextHearts: [boolean, boolean, boolean, boolean] = [
        ...prev.hearts,
      ] as [boolean, boolean, boolean, boolean];
      nextHearts[1] = true;
      return {
        ...prev,
        openedGiftIds: nextOpened,
        hearts: nextHearts,
      };
    });
  }, []);

  const setQuizQuestionIndex = useCallback((index: number) => {
    setState((prev) => ({ ...prev, quizQuestionIndex: index }));
  }, []);

  const completeQuiz = useCallback(() => {
    setState((prev) => {
      const nextHearts: [boolean, boolean, boolean, boolean] = [
        ...prev.hearts,
      ] as [boolean, boolean, boolean, boolean];
      nextHearts[2] = true;
      return {
        ...prev,
        quizCompleted: true,
        hearts: nextHearts,
      };
    });
  }, []);

  const markEnvelopeOpened = useCallback(() => {
    setState((prev) => ({ ...prev, envelopeOpened: true }));
  }, []);

  const markCandleBlown = useCallback(() => {
    setState((prev) => {
      const nextHearts: [boolean, boolean, boolean, boolean] = [
        ...prev.hearts,
      ] as [boolean, boolean, boolean, boolean];
      nextHearts[3] = true;
      return {
        ...prev,
        candleBlown: true,
        hearts: nextHearts,
      };
    });
  }, []);

  const acceptAutoplayPrompt = useCallback(() => {
    hasMadeMusicChoiceRef.current = true;
    setAutoplayPromptVisible(false);
    const romantic = romanticAudioRef.current;
    if (!romantic) return;
    romantic.muted = isMuted;
    romantic.volume = 0.38;
    if (romantic.paused) {
      const p = romantic.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setAudioError(
            `Could not play romantic music (${SITE_ASSETS.romanticAudio}).`
          );
        });
      }
    }
  }, [isMuted]);

  const dismissAutoplayPrompt = useCallback(() => {
    hasMadeMusicChoiceRef.current = true;
    setAutoplayPromptVisible(false);
  }, []);

  const playBirthdayAudio = useCallback(() => {
    hasMadeMusicChoiceRef.current = true;
    setAutoplayPromptVisible(false);

    // Smoothly fade out romantic background music if playing
    const romantic = romanticAudioRef.current;
    if (romantic && !romantic.paused) {
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
      }
      fadeIntervalRef.current = window.setInterval(() => {
        if (romantic.volume > 0.1) {
          romantic.volume = Math.max(0, romantic.volume - 0.15);
        } else {
          romantic.pause();
          romantic.volume = 0.38;
          if (fadeIntervalRef.current !== null) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
        }
      }, 60);
    }

    setActiveTrack('birthday');
    activeTrackRef.current = 'birthday';

    const birthday = birthdayAudioRef.current;
    if (!birthday || audioMissing) return;
    birthday.muted = isMuted;

    // Prevent duplicate/overlapping playback if already playing
    if (!birthday.paused) return;

    const playPromise = birthday.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        const name = err instanceof Error ? err.name : '';
        if (name === 'NotAllowedError') {
          setAudioError('Tap Play in the top bar to start the birthday song.');
        } else {
          setAudioMissing(true);
          setAudioError(
            `Birthday audio could not be played (${SITE_ASSETS.birthdayAudio}).`
          );
        }
        setIsPlayingAudio(false);
      });
    }
  }, [audioMissing, isMuted]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (romanticAudioRef.current) romanticAudioRef.current.muted = next;
      if (birthdayAudioRef.current) birthdayAudioRef.current.muted = next;
      return next;
    });
  }, []);

  const togglePlayPause = useCallback(() => {
    hasMadeMusicChoiceRef.current = true;
    setAutoplayPromptVisible(false);
    const currentAudio =
      activeTrackRef.current === 'birthday'
        ? birthdayAudioRef.current
        : romanticAudioRef.current;
    if (!currentAudio) return;

    if (!currentAudio.paused) {
      currentAudio.pause();
    } else {
      currentAudio.muted = isMuted;
      const p = currentAudio.play();
      if (p && typeof p.catch === 'function') {
        p.catch((err: unknown) => {
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError') {
            setAudioError('Browser blocked playback. Please tap Play again.');
          } else {
            setAudioMissing(true);
            setAudioError('Audio file could not be played.');
          }
        });
      }
    }
  }, [isMuted]);

  const resetJourney = useCallback(() => {
    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    if (birthdayAudioRef.current) {
      birthdayAudioRef.current.pause();
      birthdayAudioRef.current.currentTime = 0;
    }
    if (romanticAudioRef.current) {
      romanticAudioRef.current.volume = 0.38;
      romanticAudioRef.current.currentTime = 0;
    }
    setActiveTrack('romantic');
    activeTrackRef.current = 'romantic';
    setIsPlayingAudio(false);
    setState(DEFAULT_STATE);
  }, []);

  return (
    <JourneyContext.Provider
      value={{
        ...state,
        goToPage,
        goBack,
        fillHeart,
        markGiftOpened,
        setQuizQuestionIndex,
        completeQuiz,
        markEnvelopeOpened,
        markCandleBlown,
        resetJourney,
        activeTrack,
        isPlayingAudio,
        isMuted,
        audioMissing,
        audioError,
        autoplayPromptVisible,
        acceptAutoplayPrompt,
        dismissAutoplayPrompt,
        playBirthdayAudio,
        toggleMute,
        togglePlayPause,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
};

export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext);
  if (!ctx) {
    throw new Error('useJourney must be used within a JourneyProvider');
  }
  return ctx;
}
