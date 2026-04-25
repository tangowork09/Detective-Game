import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Cut wires in order based on candle colors. Five wires, deduce sequence
 * from in-world clues (we just expose the clue inline).
 */

interface Wire {
  id: number;
  color: string;
  cssColor: string;
  cut: boolean;
}

const ORDER = [3, 0, 4, 2, 1]; // correct cut sequence by id
const WIRES: Wire[] = [
  { id: 0, color: 'Amber', cssColor: '#d9a86c', cut: false },
  { id: 1, color: 'Blood', cssColor: '#b8413a', cut: false },
  { id: 2, color: 'Teal',  cssColor: '#5e8a90', cut: false },
  { id: 3, color: 'Bone',  cssColor: '#f1e7d3', cut: false },
  { id: 4, color: 'Coal',  cssColor: '#1a1410', cut: false },
];

const WireDefusePuzzle = memo(function Wire({ onSolve, onFail, autoSolveSignal }: PuzzleProps) {
  const [wires, setWires] = useState<Wire[]>(WIRES);
  const [progress, setProgress] = useState(0);

  const done = progress === ORDER.length;
  useEffect(() => {
    if (done) {
      const t = window.setTimeout(onSolve, 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [done, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      setWires(WIRES.map((w) => ({ ...w, cut: true })));
      setProgress(ORDER.length);
    }
  }, [autoSolveSignal]);

  const cut = (id: number) => {
    if (wires.find((w) => w.id === id)?.cut) return;
    if (ORDER[progress] === id) {
      setWires((ws) => ws.map((w) => (w.id === id ? { ...w, cut: true } : w)));
      setProgress((p) => p + 1);
    } else {
      onFail();
      setWires(WIRES.map((w) => ({ ...w, cut: false })));
      setProgress(0);
    }
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Five candles around the door, in five colors. Cut the wires in the order the candles are lit:
        <span className="ml-2 font-display text-noir-amber">BONE → AMBER → COAL → TEAL → BLOOD</span>
      </p>
      <div className="mx-auto flex gap-2">
        {wires.map((w) => (
          <button
            key={w.id}
            onClick={() => cut(w.id)}
            disabled={w.cut}
            className="grid h-32 w-14 place-items-center rounded border border-noir-fog bg-noir-bg/60"
            style={{ boxShadow: 'inset 0 0 14px rgba(0,0,0,0.7)' }}
            aria-label={`${w.color} wire`}
          >
            <div
              className="relative h-full w-2 transition-all duration-300"
              style={{
                background: w.cssColor,
                boxShadow: `0 0 10px ${w.cssColor}aa`,
                clipPath: w.cut ? 'polygon(0 0, 100% 0, 100% 40%, 0 40%, 0 60%, 100% 60%, 100% 100%, 0 100%)' : 'none',
              }}
            />
          </button>
        ))}
      </div>
      <p className="text-center font-body text-xs text-noir-paper/60">PROGRESS {progress} / {ORDER.length}</p>
      {done && <p className="text-center font-display tracking-widest text-noir-amber">DEFUSED</p>}
    </div>
  );
});

export default WireDefusePuzzle;
