import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Rotate three mirrors to redirect the lighthouse beam to a target. Each
 * mirror has 4 orientations (45°, 135°, 225°, 315°). Solution is encoded.
 */

const N = 5;
type Cell = '.' | 'S' | 'T' | 'M0' | 'M1' | 'M2' | 'M3';
//                    /     \     /     \   (oriented)

const LAYOUT: Cell[] = [
  '.', '.', '.', '.', 'T',
  '.', '.', '.', '.', '.',
  'S', 'M0', '.', 'M0', '.',
  '.', '.', '.', '.', '.',
  '.', '.', 'M0', '.', '.',
];

// solution: rotate to specific orientations to bend S→right→up→right→T
const SOLUTION: Record<number, 0 | 1 | 2 | 3> = {
  11: 1, // first mirror — slash /
  13: 0, // second mirror — backslash \
  22: 1, // third mirror — slash /
};

const MirrorBeamPuzzle = memo(function MirrorBeam({ onSolve, autoSolveSignal }: PuzzleProps) {
  const [cells, setCells] = useState<Cell[]>(() => LAYOUT.slice() as Cell[]);

  // simulate
  const path = simulate(cells);
  const reachedTarget = path.length > 0 && path[path.length - 1] === LAYOUT.indexOf('T');

  useEffect(() => {
    if (reachedTarget) {
      const t = window.setTimeout(onSolve, 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [reachedTarget, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      const next = cells.slice();
      Object.entries(SOLUTION).forEach(([k, v]) => {
        next[Number(k)] = (`M${v}`) as Cell;
      });
      setCells(next);
    }
  }, [autoSolveSignal, cells]);

  const rotate = (i: number) => {
    setCells((cs) => {
      const next = cs.slice();
      const c = next[i];
      if (c && c.startsWith('M')) {
        const o = (Number(c.slice(1)) + 1) % 4;
        next[i] = (`M${o}`) as Cell;
      }
      return next;
    });
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Rotate the mirrors to bend the lamp beam from <span className="text-noir-amber">S</span> (lamp) to <span className="text-noir-amber">T</span> (door).
      </p>
      <div
        className="mx-auto grid"
        style={{ gridTemplateColumns: `repeat(${N}, 64px)`, gridTemplateRows: `repeat(${N}, 64px)`, gap: 4 }}
      >
        {cells.map((c, i) => {
          const onPath = path.includes(i);
          const onPathBorder = path[0] === i || path[path.length - 1] === i;
          const isMirror = c.startsWith('M');
          return (
            <button
              key={i}
              onClick={() => rotate(i)}
              disabled={!isMirror}
              className={`relative grid h-16 w-16 place-items-center rounded ${
                isMirror ? 'border-2 border-noir-fog hover:border-noir-amber' : 'border border-noir-fog/40'
              }`}
              style={{
                background: onPath ? 'rgba(217,168,108,0.18)' : '#0b1418',
                boxShadow: onPathBorder ? '0 0 24px rgba(217,168,108,0.35)' : 'inset 0 0 8px rgba(0,0,0,0.7)',
              }}
              aria-label={`cell ${i}`}
            >
              {c === 'S' && <span className="font-display text-xl text-noir-amber">S</span>}
              {c === 'T' && <span className="font-display text-xl text-noir-amber">T</span>}
              {isMirror && <Mirror orientation={Number(c.slice(1)) as 0 | 1 | 2 | 3} />}
            </button>
          );
        })}
      </div>
      {reachedTarget && <p className="text-center font-display tracking-widest text-noir-amber">DOOR REVEALED</p>}
    </div>
  );
});

function Mirror({ orientation }: { orientation: 0 | 1 | 2 | 3 }) {
  // 0 = \, 1 = /, 2 = \, 3 = / (4 visual states; doubled to allow rotation)
  const angle = orientation * 45 + 45;
  return (
    <div
      className="h-12 w-1 rounded bg-gradient-to-b from-noir-paper to-noir-fog"
      style={{ transform: `rotate(${angle}deg)`, boxShadow: '0 0 8px rgba(241,231,211,0.4)' }}
    />
  );
}

/** Simulate beam path. Returns visited cell indices including S, mirrors, and target. */
function simulate(cells: Cell[]): number[] {
  const start = cells.indexOf('S');
  if (start < 0) return [];
  let pos = start;
  // dir: 0=N, 1=E, 2=S, 3=W. Lamp shoots east initially.
  let dir: 0 | 1 | 2 | 3 = 1;
  const visited: number[] = [pos];
  for (let step = 0; step < 30; step++) {
    const nx = (pos % N) + (dir === 1 ? 1 : dir === 3 ? -1 : 0);
    const ny = Math.floor(pos / N) + (dir === 2 ? 1 : dir === 0 ? -1 : 0);
    if (nx < 0 || nx >= N || ny < 0 || ny >= N) return visited;
    pos = ny * N + nx;
    visited.push(pos);
    const cell = cells[pos];
    if (!cell) return visited;
    if (cell === 'T') return visited;
    if (cell.startsWith('M')) {
      const o = Number(cell.slice(1));
      // 0 or 2 = \ : N↔E, S↔W
      // 1 or 3 = / : N↔W, S↔E
      const isSlash = o % 2 === 1;
      dir = reflect(dir, isSlash);
    }
  }
  return visited;
}

function reflect(dir: 0 | 1 | 2 | 3, isSlash: boolean): 0 | 1 | 2 | 3 {
  if (isSlash) {
    // /
    if (dir === 0) return 1;
    if (dir === 1) return 0;
    if (dir === 2) return 3;
    return 2;
  } else {
    // \
    if (dir === 0) return 3;
    if (dir === 3) return 0;
    if (dir === 1) return 2;
    return 1;
  }
}

export default MirrorBeamPuzzle;
