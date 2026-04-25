import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Connect stars in correct order. The chart's hidden constellation reveals
 * the safe combo on the back of the page.
 */

interface Star {
  id: number;
  x: number;
  y: number;
  order: number; // correct connection order, 0-based
}

const STARS: Star[] = [
  { id: 0, x: 0.18, y: 0.32, order: 0 },
  { id: 1, x: 0.42, y: 0.18, order: 1 },
  { id: 2, x: 0.62, y: 0.32, order: 2 },
  { id: 3, x: 0.78, y: 0.62, order: 3 },
  { id: 4, x: 0.50, y: 0.74, order: 4 },
  { id: 5, x: 0.22, y: 0.66, order: 5 },
  // distractors
  { id: 6, x: 0.70, y: 0.84, order: -1 },
  { id: 7, x: 0.10, y: 0.84, order: -1 },
  { id: 8, x: 0.88, y: 0.18, order: -1 },
];

const ConstellationPuzzle = memo(function Const({ onSolve, onFail, autoSolveSignal }: PuzzleProps) {
  const [path, setPath] = useState<number[]>([]);
  const total = STARS.filter((s) => s.order >= 0).length;
  const solved = path.length === total && path.every((id, i) => STARS.find((s) => s.id === id)?.order === i);

  useEffect(() => {
    if (solved) {
      const t = window.setTimeout(onSolve, 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [solved, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      const ord = STARS.filter((s) => s.order >= 0).sort((a, b) => a.order - b.order).map((s) => s.id);
      setPath(ord);
    }
  }, [autoSolveSignal]);

  const click = (id: number) => {
    if (path.includes(id)) return;
    const star = STARS.find((s) => s.id === id);
    if (!star) return;
    const expectedOrder = path.length;
    if (star.order === expectedOrder) {
      setPath((p) => [...p, id]);
    } else {
      onFail();
      setPath([]);
    }
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Connect the stars in the order Clara marked. Wrong star = constellation resets.
      </p>
      <div
        className="relative mx-auto rounded-lg border border-noir-fog"
        style={{
          width: 'min(80vw, 520px)',
          aspectRatio: '1.4',
          background:
            'radial-gradient(circle at 50% 30%, #0e1a22 0%, #050709 70%), repeating-linear-gradient(45deg, transparent, transparent 50px, rgba(255,255,255,0.02) 50px, rgba(255,255,255,0.02) 51px)',
          boxShadow: 'inset 0 0 60px rgba(0,0,0,0.8)',
        }}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 70" preserveAspectRatio="none">
          {path.map((id, i) => {
            const next = path[i + 1];
            if (next === undefined) return null;
            const a = STARS.find((s) => s.id === id)!;
            const b = STARS.find((s) => s.id === next)!;
            return <line key={`l${i}`} x1={a.x * 100} y1={a.y * 70} x2={b.x * 100} y2={b.y * 70} stroke="#d9a86c" strokeWidth="0.4" />;
          })}
        </svg>
        {STARS.map((s) => {
          const isOnPath = path.includes(s.id);
          return (
            <button
              key={s.id}
              onClick={() => click(s.id)}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${s.x * 100}%`,
                top: `${s.y * 100}%`,
                width: 18,
                height: 18,
                background: isOnPath ? '#d9a86c' : '#f1e7d3',
                boxShadow: isOnPath ? '0 0 16px #d9a86c' : '0 0 6px rgba(241,231,211,0.6)',
              }}
              aria-label={`star ${s.id}`}
            />
          );
        })}
      </div>
      {solved && <p className="text-center font-display tracking-widest text-noir-amber">CONSTELLATION COMPLETE</p>}
    </div>
  );
});

export default ConstellationPuzzle;
