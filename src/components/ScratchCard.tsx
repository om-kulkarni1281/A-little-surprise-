import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ScratchCardProps {
  children: React.ReactNode;
  resetKey: string;
}

export const ScratchCard: React.FC<ScratchCardProps> = ({
  children,
  resetKey,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const scratchMovesRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f9a8d4');
    grad.addColorStop(0.45, '#fde68a');
    grad.addColorStop(0.8, '#f472b6');
    grad.addColorStop(1, '#fbbf24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    for (let i = 0; i < 45; i++) {
      const rx = ((i * 67) % w);
      const ry = ((i * 41) % h);
      ctx.beginPath();
      ctx.arc(rx, ry, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(60, 14, 48, 0.85)';
    ctx.font = 'bold 16px Quicksand, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Scratch with finger or mouse ✨', w / 2, h / 2);
  }, []);

  useEffect(() => {
    setRevealed(false);
    scratchMovesRef.current = 0;
    paintFoil();
  }, [resetKey, paintFoil]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    scratchMovesRef.current += 1;
    if (scratchMovesRef.current >= 22) {
      setRevealed(true);
    }
  };

  return (
    <div className="w-full">
      <div className="relative overflow-hidden rounded-2xl border border-pink-200/35 bg-purple-950/55 p-5 shadow-inner">
        <div className="relative z-0">{children}</div>

        {!revealed && (
          <motion.canvas
            ref={canvasRef}
            width={360}
            height={170}
            exit={{ opacity: 0 }}
            onMouseDown={(e) => {
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onMouseMove={(e) => {
              if (isDrawingRef.current) scratchAt(e.clientX, e.clientY);
            }}
            onMouseUp={() => {
              isDrawingRef.current = false;
            }}
            onMouseLeave={() => {
              isDrawingRef.current = false;
            }}
            onTouchStart={(e) => {
              const t = e.touches[0];
              if (t) scratchAt(t.clientX, t.clientY);
            }}
            onTouchMove={(e) => {
              const t = e.touches[0];
              if (t) scratchAt(t.clientX, t.clientY);
            }}
            aria-label="Scratch off foil to reveal gift message"
            className="absolute inset-0 z-10 h-full w-full cursor-crosshair touch-none rounded-2xl"
          />
        )}
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-amber-200/85 transition hover:text-amber-100"
        >
          <Sparkles className="h-3 w-3" />
          Tap here to reveal instantly
        </button>
      )}
    </div>
  );
};
