import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { SECRET_ENTRANCE_CONTENT } from '../data/content';

export type PageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const PAGE_ROUTES: Record<PageNumber, string> = {
  1: '#/welcome',
  2: '#/love-question',
  3: '#/choose-your-gift',
  4: '#/our-memories',
  5: '#/love-quiz',
  6: '#/special-message',
  7: '#/make-a-wish',
  8: '#/birthday-surprise',
};

const ROUTE_TO_PAGE: Record<string, PageNumber> = {
  '#/welcome': 1,
  '#/love-question': 2,
  '#/choose-your-gift': 3,
  '#/our-memories': 4,
  '#/love-quiz': 5,
  '#/special-message': 6,
  '#/make-a-wish': 7,
  '#/birthday-surprise': 8,
};

interface PersistedState {
  entranceUnlocked: boolean;
  currentPage: PageNumber;
  maxReachedPage: PageNumber;
  openedGiftIds: string[];
  quizQuestionIndex: number;
  quizCompleted: boolean;
  envelopeOpened: boolean;
  candleBlown: boolean;
}

const STORAGE_KEY = 'birthday-surprise-journey-v1';
const ENTRANCE_UNLOCKED_KEY = 'birthday-surprise-entrance-unlocked-v1';

const DEFAULT_STATE: PersistedState = {
  entranceUnlocked: false,
  currentPage: 1,
  maxReachedPage: 1,
  openedGiftIds: [],
  quizQuestionIndex: 0,
  quizCompleted: false,
  envelopeOpened: false,
  candleBlown: false,
};

function parseHashPage(): { page: PageNumber | null; isInvalid: boolean } {
  const rawHash = window.location.hash.trim().replace(/\/+$/, '');
  if (!rawHash || rawHash === '#') {
    return { page: null, isInvalid: false };
  }
  const matched = ROUTE_TO_PAGE[rawHash.toLowerCase()] ?? null;
  return { page: matched, isInvalid: matched === null };
}

function cleanupLegacyLocalStorage(): void {
  try {
    window.localStorage.removeItem(ENTRANCE_UNLOCKED_KEY);
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function loadEntranceUnlocked(): boolean {
  cleanupLegacyLocalStorage();
  try {
    return window.sessionStorage.getItem(ENTRANCE_UNLOCKED_KEY) === 'true';
  } catch {
    return false;
  }
}

function saveEntranceUnlocked(unlocked: boolean): void {
  try {
    if (unlocked) {
      window.sessionStorage.setItem(ENTRANCE_UNLOCKED_KEY, 'true');
    } else {
      window.sessionStorage.removeItem(ENTRANCE_UNLOCKED_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

function loadInitialState(): PersistedState {
  const entranceUnlocked = loadEntranceUnlocked();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed: PersistedState = raw
      ? { ...DEFAULT_STATE, ...JSON.parse(raw), entranceUnlocked }
      : { ...DEFAULT_STATE, entranceUnlocked };
    const { page, isInvalid } = parseHashPage();
    if (isInvalid) {
      return { ...parsed, currentPage: 1, entranceUnlocked };
    }
    if (page) {
      return {
        ...parsed,
        currentPage: page,
        maxReachedPage: page > parsed.maxReachedPage ? page : parsed.maxReachedPage,
        entranceUnlocked,
      };
    }
    return parsed;
  } catch {
    return { ...DEFAULT_STATE, entranceUnlocked };
  }
}

interface JourneyContextValue extends PersistedState {
  verifyPasscode: (code: string) => boolean;
  unlockEntrance: () => void;
  goToPage: (page: PageNumber) => void;
  goBack: () => void;
  markGiftOpened: (giftId: string) => void;
  setQuizQuestionIndex: (index: number) => void;
  completeQuiz: () => void;
  markEnvelopeOpened: () => void;
  markCandleBlown: () => void;
  resetJourney: () => void;
}

const JourneyContext = createContext<JourneyContextValue | null>(null);

export const JourneyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  // Persist journey state
  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (state.entranceUnlocked) {
        saveEntranceUnlocked(true);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync URL hash with current page
  useEffect(() => {
    const targetHash = PAGE_ROUTES[state.currentPage];
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.currentPage]);

  // Support browser back/forward buttons, direct links, and invalid route redirects
  useEffect(() => {
    const handleHashChange = () => {
      const { page, isInvalid } = parseHashPage();
      if (isInvalid) {
        window.history.replaceState(null, '', PAGE_ROUTES[1]);
        setState((prev) =>
          prev.currentPage === 1 ? prev : { ...prev, currentPage: 1 }
        );
        return;
      }
      if (!page) return;
      setState((prev) => {
        if (page === prev.currentPage) return prev;
        return {
          ...prev,
          currentPage: page,
          maxReachedPage: page > prev.maxReachedPage ? page : prev.maxReachedPage,
        };
      });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const verifyPasscode = useCallback((code: string) => {
    return code === SECRET_ENTRANCE_CONTENT.passcode;
  }, []);

  const unlockEntrance = useCallback(() => {
    saveEntranceUnlocked(true);
    setState((prev) =>
      prev.entranceUnlocked ? prev : { ...prev, entranceUnlocked: true }
    );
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

  const markGiftOpened = useCallback((giftId: string) => {
    setState((prev) => {
      const already = prev.openedGiftIds.includes(giftId);
      const nextOpened = already
        ? prev.openedGiftIds
        : [...prev.openedGiftIds, giftId];
      return {
        ...prev,
        openedGiftIds: nextOpened,
      };
    });
  }, []);

  const setQuizQuestionIndex = useCallback((index: number) => {
    setState((prev) => ({ ...prev, quizQuestionIndex: index }));
  }, []);

  const completeQuiz = useCallback(() => {
    setState((prev) => ({
      ...prev,
      quizCompleted: true,
    }));
  }, []);

  const markEnvelopeOpened = useCallback(() => {
    setState((prev) => ({ ...prev, envelopeOpened: true }));
  }, []);

  const markCandleBlown = useCallback(() => {
    setState((prev) => ({
      ...prev,
      candleBlown: true,
    }));
  }, []);

  const resetJourney = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      entranceUnlocked: prev.entranceUnlocked,
    }));
  }, []);

  return (
    <JourneyContext.Provider
      value={{
        ...state,
        verifyPasscode,
        unlockEntrance,
        goToPage,
        goBack,
        markGiftOpened,
        setQuizQuestionIndex,
        completeQuiz,
        markEnvelopeOpened,
        markCandleBlown,
        resetJourney,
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
