import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { SECRET_ENTRANCE_CONTENT } from '../data/content';

export type PageNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const SECRET_INVITATION_ROUTE = '#/secret-invitation';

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
  currentPage: 2,
  maxReachedPage: 2,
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

function cleanupLegacyUnlockFlags(): void {
  try {
    window.localStorage.removeItem(ENTRANCE_UNLOCKED_KEY);
    window.localStorage.removeItem(STORAGE_KEY);
    window.sessionStorage.removeItem(ENTRANCE_UNLOCKED_KEY);
  } catch {
    // Ignore storage errors
  }
}

function loadInitialState(): PersistedState {
  cleanupLegacyUnlockFlags();
  // Always start fresh at the Secret Invitation & step 2 (Cute Question) so direct URLs cannot skip the journey.
  return { ...DEFAULT_STATE, entranceUnlocked: false, currentPage: 2, maxReachedPage: 2 };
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

  // Persist journey progress (never persist entranceUnlocked so every load/refresh starts at the Secret Invitation)
  useEffect(() => {
    try {
      const { entranceUnlocked: _ignore, ...progress } = state;
      void _ignore;
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Sync URL hash strictly with the ACTUALLY rendered screen
  useEffect(() => {
    const targetHash = state.entranceUnlocked
      ? PAGE_ROUTES[state.currentPage]
      : SECRET_INVITATION_ROUTE;
    if (window.location.hash !== targetHash) {
      if (state.entranceUnlocked) {
        window.history.pushState(null, '', targetHash);
      } else {
        window.history.replaceState(null, '', targetHash);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [state.entranceUnlocked, state.currentPage]);

  // Enforce strict sequential browser Back/Forward & block direct URL skipping
  useEffect(() => {
    const handleHashChange = () => {
      const { page, isInvalid } = parseHashPage();
      setState((prev) => {
        if (!prev.entranceUnlocked) {
          window.history.replaceState(null, '', SECRET_INVITATION_ROUTE);
          return prev;
        }
        if (isInvalid || !page || page === 1) {
          window.history.replaceState(null, '', PAGE_ROUTES[prev.currentPage]);
          return prev;
        }
        // Block skipping ahead past the next allowed page or jumping over unreached pages
        if (page > prev.maxReachedPage) {
          window.history.replaceState(null, '', PAGE_ROUTES[prev.currentPage]);
          return prev;
        }
        // Enforce single-step sequential back/forward transitions
        if (page === prev.currentPage) return prev;
        if (Math.abs(page - prev.currentPage) > 1) {
          const step = page < prev.currentPage ? prev.currentPage - 1 : prev.currentPage + 1;
          const clamped = Math.max(2, Math.min(8, Math.min(step, prev.maxReachedPage))) as PageNumber;
          window.history.replaceState(null, '', PAGE_ROUTES[clamped]);
          return { ...prev, currentPage: clamped };
        }
        return { ...prev, currentPage: page };
      });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const verifyPasscode = useCallback((code: string) => {
    return code === SECRET_ENTRANCE_CONTENT.passcode;
  }, []);

  const unlockEntrance = useCallback(() => {
    setState((prev) => {
      const nextPage: PageNumber = prev.currentPage > 2 ? prev.currentPage : 2;
      return {
        ...prev,
        entranceUnlocked: true,
        currentPage: nextPage,
        maxReachedPage: nextPage > prev.maxReachedPage ? nextPage : prev.maxReachedPage,
      };
    });
  }, []);

  const goToPage = useCallback((page: PageNumber) => {
    setState((prev) => {
      if (!prev.entranceUnlocked) return prev;
      const target = Math.max(2, Math.min(8, page)) as PageNumber;
      // Strict sequential rule: can only advance to currentPage + 1 or move to immediately previous page
      if (target > prev.currentPage + 1 && target > prev.maxReachedPage) {
        return prev;
      }
      if (target < prev.currentPage - 1) {
        return { ...prev, currentPage: (prev.currentPage - 1) as PageNumber };
      }
      return {
        ...prev,
        currentPage: target,
        maxReachedPage: target > prev.maxReachedPage ? target : prev.maxReachedPage,
      };
    });
  }, []);

  const goBack = useCallback(() => {
    setState((prev) => {
      if (prev.currentPage <= 2) return prev;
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
    cleanupLegacyUnlockFlags();
    window.history.replaceState(null, '', SECRET_INVITATION_ROUTE);
    setState({ ...DEFAULT_STATE, entranceUnlocked: false });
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
