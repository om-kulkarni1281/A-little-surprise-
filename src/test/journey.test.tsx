import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

const playMock = vi.fn().mockResolvedValue(undefined);
const pauseMock = vi.fn();

beforeEach(() => {
  if (typeof window.localStorage?.clear !== 'function') {
    const store = new Map<string, string>();
    const memoryStorage: Storage = {
      get length() {
        return store.size;
      },
      clear: () => store.clear(),
      getItem: (key: string) => store.get(key) ?? null,
      key: (index: number) => Array.from(store.keys())[index] ?? null,
      removeItem: (key: string) => {
        store.delete(key);
      },
      setItem: (key: string, value: string) => {
        store.set(key, String(value));
      },
    };
    Object.defineProperty(window, 'localStorage', {
      value: memoryStorage,
      configurable: true,
    });
    vi.stubGlobal('localStorage', memoryStorage);
  }
  window.localStorage.clear();
  sessionStorage.clear();
  window.location.hash = '';
  playMock.mockClear();
  pauseMock.mockClear();

  vi.stubGlobal(
    'Audio',
    vi.fn().mockImplementation(() => ({
      play: playMock,
      pause: pauseMock,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      loop: false,
      muted: false,
      paused: true,
      preload: 'auto',
      currentTime: 0,
    }))
  );
});

function unlockWithCinematicReveal() {
  vi.useFakeTimers();
  fireEvent.click(screen.getByRole('button', { name: 'Digit 2' }));
  fireEvent.click(screen.getByRole('button', { name: 'Digit 9' }));
  fireEvent.click(screen.getByRole('button', { name: 'Digit 0' }));
  fireEvent.click(screen.getByRole('button', { name: 'Digit 6' }));
  act(() => {
    vi.advanceTimersByTime(500); // Keypad fade-out -> arrow scene
  });
  // Celebration screen must remain hidden while arrow flies toward balloon
  expect(screen.queryByText(/Today is your special day!/i)).not.toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(1900); // Arrow flight completes -> balloon pop
  });
  expect(screen.queryByText(/Today is your special day!/i)).not.toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(850); // Pop completes -> celebration screen
  });
  vi.useRealTimers();
  expect(screen.getByText(/Today is your special day!/i)).toBeInTheDocument();
  fireEvent.click(
    screen.getByRole('button', { name: /Enter Your Birthday World ❤️/i })
  );
}

describe('Birthday Surprise 8-Page Journey', () => {
  it('navigates sequentially through all 8 pages and completes all key interactions', async () => {
    render(<App />);

    // SECRET ENTRANCE: Wrong code stays locked and URL stays #/secret-invitation (never #/love-question)
    expect(screen.getByText(/A Little Secret Before We Begin/i)).toBeInTheDocument();
    expect(window.location.hash).toBe('#/secret-invitation');
    expect(screen.queryByText(/1712/i)).not.toBeInTheDocument();
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Digit 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 6' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 0' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 9' }));
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByText(/A Little Secret Before We Begin/i)).toBeInTheDocument();

    vi.useRealTimers();
    unlockWithCinematicReveal();

    // PAGE 2: The Cute Question (enters directly from Birthday Reveal, no old welcome homepage)
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Happy Birthday, My Love!/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar', { name: /Love quiz progress/i })).not.toBeInTheDocument();
    const bgLayer = document.querySelector('.romantic-bg-layer');
    expect(bgLayer).toBeInTheDocument();

    const noBtn = screen.getByRole('button', { name: /No \(playful dodging button\)/i });
    fireEvent.mouseEnter(noBtn);
    fireEvent.click(noBtn);
    expect(screen.getByText(/That button is a little shy/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /YES ❤️/i }));
    await waitFor(() => {
      expect(screen.getByText(/You're my favourite person!/i)).toBeInTheDocument();
    });

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Continue →/i }));

    // PAGE 3: Choose Your Gift (no heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/Pick a Gift for You/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('progressbar', { name: /Love quiz progress/i })).not.toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Open gift: Sweet Promise/i }));
    act(() => {
      vi.advanceTimersByTime(600);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText(/A Little Promise for You/i)).toBeInTheDocument();
    });

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Continue →/i }));

    // PAGE 4: 3D Memory Universe (no heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/Every Picture Holds a Little Piece of Us/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('progressbar', { name: /Love quiz progress/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Some moments become memories, but some memories stay forever\./i)).toBeInTheDocument();

    // Pause/Resume orbit control
    fireEvent.click(screen.getByRole('button', { name: /Pause 3D orbit/i }));
    expect(screen.getByRole('button', { name: /Resume 3D orbit/i })).toBeInTheDocument();

    // Open lightbox on first photo
    fireEvent.click(screen.getAllByAltText(/That smile & the little flower in your hair/i)[0]);
    const lightbox = screen.getByRole('dialog');
    expect(within(lightbox).getByText('1 / 7')).toBeInTheDocument();
    fireEvent.click(within(lightbox).getByRole('button', { name: /Next memory/i }));
    expect(within(lightbox).getByText('2 / 7')).toBeInTheDocument();
    fireEvent.click(within(lightbox).getByRole('button', { name: /Close photo lightbox/i }));

    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));

    // PAGE 5: A Little Love Quiz (5-heart progress indicator fills progressively per completed question)
    await waitFor(() => {
      expect(screen.getByText(/A Little Love Quiz/i)).toBeInTheDocument();
    });
    const heartProgress = screen.getByRole('progressbar', { name: /Love quiz progress/i });
    expect(heartProgress).toBeInTheDocument();
    expect(heartProgress).toHaveAttribute('aria-valuemax', '5');
    expect(heartProgress).toHaveAttribute('aria-valuenow', '0');
    expect(heartProgress.querySelectorAll('path[fill="transparent"]')).toHaveLength(5);

    const correctAnswers = [
      /Both at the same time ❤️/i,
      /Me 😂/i,
      /Both equally 🥹/i,
      /Understanding each other ❤️/i,
      /Wherever you are ❤️/i,
    ];

    for (let i = 0; i < correctAnswers.length; i++) {
      await waitFor(() => {
        expect(screen.getByText(`${i + 1}/5`)).toBeInTheDocument();
      });
      expect(heartProgress).toHaveAttribute('aria-valuenow', String(i));
      expect(heartProgress.querySelectorAll('path[fill="#fb7185"]')).toHaveLength(i);
      expect(heartProgress.querySelectorAll('path[fill="transparent"]')).toHaveLength(5 - i);

      // Clicking a decoy option should NOT advance or fill a heart
      if (i === 0) {
        fireEvent.click(screen.getByRole('button', { name: /Still a mystery/i }));
        expect(screen.getByText('1/5')).toBeInTheDocument();
        expect(heartProgress).toHaveAttribute('aria-valuenow', '0');
      }

      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: correctAnswers[i] }));
      act(() => {
        vi.advanceTimersByTime(1200);
      });
      vi.useRealTimers();
    }

    await waitFor(() => {
      expect(screen.getByText(/Quiz Completed! You know us so well!/i)).toBeInTheDocument();
    });
    // All 5 hearts filled after completing the quiz
    expect(heartProgress).toHaveAttribute('aria-valuenow', '5');
    expect(heartProgress.querySelectorAll('path[fill="#fb7185"]')).toHaveLength(5);

    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));

    // PAGE 6: A Special Message for You (no heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/A Special Message for You/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('progressbar', { name: /Love quiz progress/i })).not.toBeInTheDocument();
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Open love letter envelope/i }));
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    vi.useRealTimers();

    await waitFor(() => {
      const letterImg = screen.getByAltText(/Handwritten birthday letter/i);
      expect(letterImg).toBeInTheDocument();
      expect(letterImg).toHaveAttribute('src', '/assets/images/handwritten-letter.jpg');
    });

    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));

    // PAGE 7: Make a Wish (no music before clicking Blow the Candle, no manual control pill)
    await waitFor(() => {
      expect(screen.getByText(/Make a Wish\.\.\./i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('progressbar', { name: /Love quiz progress/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Mute birthday song/i })).not.toBeInTheDocument();

    const audioEl = document.querySelector('audio') as HTMLAudioElement | null;
    expect(audioEl).toBeInTheDocument();
    const elPlaySpy = vi.spyOn(audioEl!, 'play').mockResolvedValue(undefined);
    const elPauseSpy = vi.spyOn(audioEl!, 'pause').mockImplementation(() => {});

    const blowBtn = screen.getByRole('button', { name: /Blow the Candle/i });
    expect(blowBtn).toBeEnabled();
    expect(screen.getByText(/Lit candle flame/i)).toBeInTheDocument();

    fireEvent.click(blowBtn);
    await waitFor(() => {
      expect(screen.getByText(/May all your wishes come true!/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Candle smoke/i)).toBeInTheDocument();
    expect(blowBtn).toBeDisabled();
    fireEvent.click(blowBtn);
    expect(elPlaySpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reveal Your Surprise →/i }));

    // PAGE 8: Final Birthday Surprise (no heart indicator, music stopped upon leaving Page 7)
    await waitFor(() => {
      expect(screen.getByText(/Your Birthday Surprise/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('progressbar', { name: /Love quiz progress/i })).not.toBeInTheDocument();
    await waitFor(() => {
      expect(elPauseSpy).toHaveBeenCalled();
    });

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /OPEN YOUR SURPRISE ❤️/i }));
    act(() => {
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();

    // Step 1 (Message with typewriter animation & Skip animation) -> Step 2 (Memories) -> Step 3 (Final Wish)
    await waitFor(() => {
      expect(screen.getByText(/A Letter From My Heart/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /Next Surprise →/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Skip animation/i }));
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Next Surprise →/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Our Little Gallery/i)).toBeInTheDocument();
      expect(screen.queryByText(/A Letter From My Heart/i)).not.toBeInTheDocument();
    });
    expect(screen.queryByText(/A Special Video For You/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Our Little Constellation/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Star: Silly Moments/i }));
    await waitFor(() => {
      expect(screen.getByText(/Laughing together over silly jokes/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Final Wish →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Happy Birthday, once again!/i)).toBeInTheDocument();
    });
    expect(
      screen.getByRole('button', { name: /Save Digital Keepsake/i })
    ).toBeInTheDocument();
    expect(window.location.hash).toBe('#/birthday-surprise');
  }, 15000);

  it('enforces strict sequential navigation and blocks skipping via direct URL or hashchange', async () => {
    // Direct URL to Page 4 must NOT bypass Secret Invitation or Cute Question
    window.location.hash = '#/our-memories';
    render(<App />);
    unlockWithCinematicReveal();
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/love-question');
    // Page 2 (first internal page) must NOT render a Back button
    expect(screen.queryByRole('button', { name: /Go to previous page/i })).not.toBeInTheDocument();

    // Attempt to skip straight to Page 7 via hashchange -> blocked, stays on #/love-question
    act(() => {
      window.location.hash = '#/make-a-wish';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/love-question');

    // Invalid route also stays on current allowed page
    act(() => {
      window.location.hash = '#/non-existent-page';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/love-question');

    // Advance sequentially Page 2 -> Page 3 -> Page 4, then Back -> Page 3 -> Page 2
    fireEvent.click(screen.getByRole('button', { name: /YES ❤️/i }));
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Continue →/i }));
    await waitFor(() => {
      expect(screen.getByText(/Pick a Gift for You/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/choose-your-gift');

    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    await waitFor(() => {
      expect(screen.getByText(/Every Picture Holds a Little Piece of Us/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/our-memories');

    // Back button steps strictly one page back: 4 -> 3 -> 2
    fireEvent.click(screen.getByRole('button', { name: /Go to previous page/i }));
    await waitFor(() => {
      expect(screen.getByText(/Pick a Gift for You/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/choose-your-gift');

    fireEvent.click(screen.getByRole('button', { name: /Go to previous page/i }));
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/love-question');
  });

  it('opens all 3 gifts on Page 3, zooms letter on Page 6, and does not autoplay when returning to Page 7', async () => {
    render(<App />);
    unlockWithCinematicReveal();

    // Advance Page 2 -> Page 3
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /YES ❤️/i }));
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Continue →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Pick a Gift for You/i)).toBeInTheDocument();
    });

    const giftExpectations = [
      { btn: /Open gift: Sweet Promise/i, title: /A Little Promise for You/i },
      { btn: /Open gift: Warm Hug/i, title: /Unlimited Warm Hugs/i },
      { btn: /Open gift: Date Night/i, title: /A Special Birthday Date/i },
    ];

    for (const g of giftExpectations) {
      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: g.btn }));
      act(() => {
        vi.advanceTimersByTime(600);
      });
      vi.useRealTimers();

      await waitFor(() => {
        expect(screen.getByText(g.title)).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole('button', { name: /Pick Another Gift/i }));
      await waitFor(
        () => {
          expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        },
        { timeout: 3000 }
      );
    }

    // Advance sequentially Page 3 -> 4 -> 5 -> 6
    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    await waitFor(() => {
      expect(screen.getByText(/Every Picture Holds a Little Piece of Us/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));
    await waitFor(() => {
      expect(screen.getByText(/A Little Love Quiz/i)).toBeInTheDocument();
    });

    const correctAnswers = [
      /Both at the same time ❤️/i,
      /Me 😂/i,
      /Both equally 🥹/i,
      /Understanding each other ❤️/i,
      /Wherever you are ❤️/i,
    ];
    for (let i = 0; i < correctAnswers.length; i++) {
      await waitFor(() => {
        expect(screen.getByText(`${i + 1}/5`)).toBeInTheDocument();
      });
      vi.useFakeTimers();
      fireEvent.click(screen.getByRole('button', { name: correctAnswers[i] }));
      act(() => {
        vi.advanceTimersByTime(1200);
      });
      vi.useRealTimers();
    }
    await waitFor(() => {
      expect(screen.getByText(/Quiz Completed! You know us so well!/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Open love letter envelope/i })).toBeInTheDocument();
    });

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Open love letter envelope/i }));
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText(/Always you ❤️/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Zoom handwritten letter/i }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: /Zoomed handwritten letter/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Close letter zoom/i }));

    // Advance sequentially Page 6 -> Page 7 -> Page 8 -> Back to Page 7 -> must NOT autoplay
    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));
    await waitFor(() => {
      expect(screen.getByText(/Make a Wish\.\.\./i)).toBeInTheDocument();
    });
    const audioEl1 = document.querySelector('audio') as HTMLAudioElement;
    const playSpy1 = vi.spyOn(audioEl1, 'play').mockResolvedValue(undefined);
    expect(playSpy1).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Reveal Your Surprise →/i }));
    await waitFor(() => {
      expect(screen.getByText(/Your Birthday Surprise/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Go to previous page/i }));
    await waitFor(() => {
      expect(screen.getByText(/Make a Wish\.\.\./i)).toBeInTheDocument();
    });
    const audioEl2 = document.querySelector('audio') as HTMLAudioElement;
    const playSpy2 = vi.spyOn(audioEl2, 'play').mockResolvedValue(undefined);
    expect(playSpy2).not.toHaveBeenCalled();
  }, 20000);

  it('always shows Secret Invitation on initial load/refresh, ignores legacy flags, and unlocks with 2906', async () => {
    // Simulate legacy localStorage & sessionStorage flags from prior builds -> must be ignored & cleaned up
    window.localStorage.setItem('birthday-surprise-entrance-unlocked-v1', 'true');
    window.localStorage.setItem('birthday-surprise-journey-v1', JSON.stringify({ entranceUnlocked: true }));
    sessionStorage.setItem('birthday-surprise-entrance-unlocked-v1', 'true');

    const { unmount } = render(<App />);
    expect(screen.getByText(/A Little Secret Before We Begin/i)).toBeInTheDocument();
    expect(window.localStorage.getItem('birthday-surprise-entrance-unlocked-v1')).toBeNull();
    expect(sessionStorage.getItem('birthday-surprise-entrance-unlocked-v1')).toBeNull();

    // Keypad Backspace & Clear + wrong digit order check
    fireEvent.click(screen.getByRole('button', { name: 'Digit 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 9' }));
    fireEvent.click(screen.getByRole('button', { name: 'Backspace' }));
    expect(screen.getByLabelText('Entered 1 of 4 digits')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear passcode' }));
    expect(screen.getByLabelText('Entered 0 of 4 digits')).toBeInTheDocument();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: 'Digit 6' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 0' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 9' }));
    fireEvent.click(screen.getByRole('button', { name: 'Digit 2' }));
    expect(screen.getByText(/Not quite! Try our special date again/i)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(700);
    });

    // Unlock with 2906
    vi.useRealTimers();
    unlockWithCinematicReveal();

    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/Happy Birthday, My Love!/i)).not.toBeInTheDocument();

    // Simulate browser refresh / direct reopen -> MUST show Secret Invitation again
    unmount();
    render(<App />);
    expect(screen.getByText(/A Little Secret Before We Begin/i)).toBeInTheDocument();
  });
});
