import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

vi.mock('canvas-confetti', () => ({
  default: vi.fn(),
}));

const playMock = vi.fn().mockResolvedValue(undefined);
const pauseMock = vi.fn();

beforeEach(() => {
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

describe('Birthday Surprise 8-Page Journey', () => {
  it('navigates sequentially through all 8 pages and completes all key interactions', async () => {
    render(<App />);

    // PAGE 1: Birthday Welcome (no 4-heart indicator)
    expect(screen.getByText(/Happy Birthday, My Love!/i)).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();
    const bgLayer = document.querySelector('.romantic-bg-layer');
    expect(bgLayer).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /OPEN YOUR SURPRISE/i }));

    // PAGE 2: The Cute Question (no 4-heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/Do You Love Me\?/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();

    const noBtn = screen.getByRole('button', { name: /No \(playful dodging button\)/i });
    fireEvent.mouseEnter(noBtn);
    fireEvent.click(noBtn);
    expect(screen.getByText(/That button is a little shy/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /YES ❤️/i }));
    await waitFor(() => {
      expect(screen.getByText(/You're my favourite person!/i)).toBeInTheDocument();
    });

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Continue →/i }));

    // PAGE 3: Choose Your Gift (no 4-heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/Pick a Gift for You/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();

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

    // PAGE 4: Our Memories (no 4-heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/Our Beautiful Memories/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();

    // Open lightbox on first photo
    fireEvent.click(screen.getByAltText(/The smile that always brightens my whole day/i));
    expect(screen.getByText('1 / 7')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next memory/i }));
    expect(screen.getByText('2 / 7')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close photo lightbox/i }));

    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));

    // PAGE 5: A Little Love Quiz (4-heart indicator visible and stays unfilled)
    await waitFor(() => {
      expect(screen.getByText(/A Little Love Quiz/i)).toBeInTheDocument();
    });
    const heartGroup = screen.getByRole('group', { name: /Love quiz decorative hearts/i });
    expect(heartGroup).toBeInTheDocument();
    expect(heartGroup.querySelectorAll('path[fill="transparent"]')).toHaveLength(4);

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

      // Clicking a decoy option should NOT advance
      if (i === 0) {
        fireEvent.click(screen.getByRole('button', { name: /Still a mystery/i }));
        expect(screen.getByText('1/5')).toBeInTheDocument();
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
    // All 4 hearts remain unfilled after completing the quiz
    expect(heartGroup.querySelectorAll('path[fill="transparent"]')).toHaveLength(4);

    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));

    // PAGE 6: A Special Message for You (no 4-heart indicator)
    await waitFor(() => {
      expect(screen.getByText(/A Special Message for You/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();
    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /Open love letter envelope/i }));
    act(() => {
      vi.advanceTimersByTime(1400);
    });
    vi.useRealTimers();

    await waitFor(() => {
      expect(screen.getByText(/You are truly special to me\./i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Continue →/i }));

    // PAGE 7: Make a Wish (no 4-heart indicator, no music before clicking Blow the Candle)
    await waitFor(() => {
      expect(screen.getByText(/Make a Wish\.\.\./i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();
    expect(playMock).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Mute birthday song/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Blow the Candle/i }));
    await waitFor(() => {
      expect(screen.getByText(/May all your wishes come true!/i)).toBeInTheDocument();
    });
    expect(playMock).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Reveal Your Surprise →/i }));

    // PAGE 8: Final Birthday Surprise (no 4-heart indicator, music stopped upon leaving Page 7)
    await waitFor(() => {
      expect(screen.getByText(/Your Birthday Surprise/i)).toBeInTheDocument();
    });
    expect(screen.queryByRole('group', { name: /Love quiz decorative hearts/i })).not.toBeInTheDocument();
    expect(pauseMock).toHaveBeenCalled();

    vi.useFakeTimers();
    fireEvent.click(screen.getByRole('button', { name: /OPEN YOUR SURPRISE ❤️/i }));
    act(() => {
      vi.advanceTimersByTime(700);
    });
    vi.useRealTimers();

    // Step 1 -> Step 2 -> Step 3 -> Step 4
    await waitFor(() => {
      expect(screen.getByText(/A Letter From My Heart/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Our Little Gallery/i)).toBeInTheDocument();
      expect(screen.queryByText(/A Letter From My Heart/i)).not.toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Next Surprise →/i }));

    await waitFor(() => {
      expect(screen.getByText(/A Special Video For You/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: /Final Wish →/i }));

    await waitFor(() => {
      expect(screen.getByText(/Happy Birthday, once again!/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/birthday-surprise');
  }, 15000);

  it('supports direct named routes, hashchange navigation, and redirects invalid routes to #/welcome', async () => {
    // Direct link to Page 4
    window.location.hash = '#/our-memories';
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/Our Beautiful Memories/i)).toBeInTheDocument();
    });

    // Browser hashchange to Page 7
    act(() => {
      window.location.hash = '#/make-a-wish';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await waitFor(() => {
      expect(screen.getByText(/Make a Wish\.\.\./i)).toBeInTheDocument();
    });

    // Invalid route redirects to #/welcome
    act(() => {
      window.location.hash = '#/non-existent-page';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    await waitFor(() => {
      expect(screen.getByText(/Happy Birthday, My Love!/i)).toBeInTheDocument();
    });
    expect(window.location.hash).toBe('#/welcome');
  });
});
