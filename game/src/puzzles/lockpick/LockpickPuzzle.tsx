import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Timing-based lockpick. Bar oscillates; press SPACE / tap when needle is in
 * the green zone. 3 pins. Difficulty narrows the green zone.
 */

const PINS = 3;
const ZONE_WIDTH: Record<string, number> = { detective: 28, sleuth: 18, phantom: 12 };

const LockpickPuzzle = memo(function LockpickPuzzle({ difficulty, onSolve, onFail, autoSolveSignal }: PuzzleProps) {
  const [pin, setPin] = useState(0);
  const [needle, setNeedle] = useState(0);
  const [target] = useState(() => 30 + Math.random() * 40);
  const [feedback, setFeedback] = useState<'idle' | 'good' | 'bad'>('idle');
  const dirRef = useRef(1);
  const speed = useRef(0.9 + Math.random() * 0.6);
  const zone = ZONE_WIDTH[difficulty] ?? 24;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = (t - last) / 16.67;
      last = t;
      setNeedle((n) => {
        let next = n + dirRef.current * speed.current * dt;
        if (next > 100) {
          next = 100;
          dirRef.current = -1;
        }
        if (next < 0) {
          next = 0;
          dirRef.current = 1;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const attempt = useCallback(() => {
    if (Math.abs(needle - target) <= zone / 2) {
      setFeedback('good');
      window.setTimeout(() => {
        setFeedback('idle');
        if (pin + 1 >= PINS) {
          onSolve();
        } else {
          setPin((p) => p + 1);
          speed.current = 0.9 + Math.random() * 0.8;
        }
      }, 250);
    } else {
      setFeedback('bad');
      window.setTimeout(() => {
        setFeedback('idle');
        onFail();
      }, 250);
    }
  }, [needle, target, zone, pin, onSolve, onFail]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        attempt();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [attempt]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) onSolve();
  }, [autoSolveSignal, onSolve]);

  const ringFill =
    feedback === 'good' ? 'var(--color-noir-amber)' : feedback === 'bad' ? 'var(--color-noir-blood)' : 'transparent';

  return (
    <div className="grid gap-4">
      <p className="font-body text-sm text-noir-paper/80">
        Press <kbd className="rounded border border-noir-fog px-1 text-xs">Space</kbd> when the needle hits the gold band. Three pins.
      </p>
      <div className="mx-auto h-8 w-[min(80vw,520px)] overflow-hidden rounded-full border border-noir-fog bg-noir-bg">
        <div className="relative h-full w-full">
          <div
            className="absolute top-0 h-full bg-noir-amber/40"
            style={{ left: `${target - zone / 2}%`, width: `${zone}%` }}
          />
          <div
            className="absolute top-0 h-full w-1 bg-noir-paper"
            style={{ left: `${needle}%`, transition: 'background 80ms', background: ringFill || 'var(--color-noir-paper)' }}
          />
        </div>
      </div>
      <div className="flex items-center justify-center gap-3">
        <span className="font-display tracking-widest text-noir-amber">Pin {pin + 1} / {PINS}</span>
        <button
          onClick={attempt}
          className="rounded border border-noir-fog px-4 py-2 hover:border-noir-amber"
        >
          Set Pin
        </button>
      </div>
    </div>
  );
});

export default LockpickPuzzle;
