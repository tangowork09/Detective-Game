import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * 4-digit combination safe. Code = 6-7 derived from chess (mate-in-2 squares
 * F·6·H·7 → but only digits go on a number wheel, so 6-7-?-? — derive last
 * two from year of resignation: 1985 → 8-5).
 */

const TARGET = [6, 7, 8, 5];

const SafePuzzle = memo(function SafePuzzle({ onSolve, onFail, autoSolveSignal }: PuzzleProps) {
  const [digits, setDigits] = useState<number[]>([0, 0, 0, 0]);
  const [shake, setShake] = useState(0);

  const correct = digits.every((d, i) => d === TARGET[i]);

  useEffect(() => {
    if (correct) {
      const t = window.setTimeout(onSolve, 800);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [correct, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) setDigits([...TARGET]);
  }, [autoSolveSignal]);

  const bump = (i: number, dir: 1 | -1) => {
    setDigits((d) => d.map((v, j) => (j === i ? (v + dir + 10) % 10 : v)));
  };

  const test = () => {
    if (correct) return;
    setShake((s) => s + 1);
    onFail();
  };

  return (
    <div className="grid gap-4">
      <p className="font-body text-sm text-noir-paper/80">
        Four-digit combination. The mayor's chess move and his resignation year point the way.
      </p>
      <div
        key={shake}
        className="mx-auto flex gap-3 rounded-2xl border-2 border-noir-amber/40 bg-gradient-to-br from-noir-shadow to-black p-6 shadow-[inset_0_0_30px_rgba(0,0,0,0.8)]"
        style={{ animation: shake > 0 ? 'safeShake 0.4s' : undefined }}
      >
        {digits.map((d, i) => (
          <div key={i} className="grid place-items-center gap-1">
            <button onClick={() => bump(i, 1)} className="font-display text-noir-amber hover:text-noir-paper" aria-label={`Increase digit ${i + 1}`}>▲</button>
            <div className="grid h-14 w-12 place-items-center rounded border border-noir-amber/40 bg-noir-bg font-display text-3xl text-noir-amber" style={{ boxShadow: 'inset 0 0 12px rgba(217,168,108,0.25)' }}>
              {d}
            </div>
            <button onClick={() => bump(i, -1)} className="font-display text-noir-amber hover:text-noir-paper" aria-label={`Decrease digit ${i + 1}`}>▼</button>
          </div>
        ))}
      </div>
      <button onClick={test} className="mx-auto rounded border border-noir-amber px-6 py-2 font-display tracking-widest text-noir-amber hover:bg-noir-amber/10">
        TURN HANDLE
      </button>
      {correct && <p className="text-center font-display tracking-widest text-noir-amber">VAULT OPEN</p>}
      <style>{`
        @keyframes safeShake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-6px); }
          75% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
});

export default SafePuzzle;
