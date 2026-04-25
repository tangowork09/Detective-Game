import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * 15-puzzle reskinned as torn-photo reassembly. Board representation is the
 * tile-id at each grid position, with `BLANK` marking the empty cell. Solved
 * when board[i] === i for all non-blank positions.
 */

const SIZES: Record<string, number> = { detective: 3, sleuth: 4, phantom: 4 };
const BLANK = -1;

function neighbors(idx: number, n: number): number[] {
  const r = Math.floor(idx / n);
  const c = idx % n;
  const out: number[] = [];
  if (r > 0) out.push(idx - n);
  if (r < n - 1) out.push(idx + n);
  if (c > 0) out.push(idx - 1);
  if (c < n - 1) out.push(idx + 1);
  return out;
}

/** Returns a solvable, scrambled board. Walks the blank by valid moves. */
function shuffleBoard(n: number): number[] {
  const total = n * n;
  // Solved state: board[i] = i for tiles, board[total-1] = BLANK
  const board: number[] = Array.from({ length: total }, (_, i) => (i === total - 1 ? BLANK : i));
  let blankIdx = total - 1;
  let prevBlank = -1;
  for (let i = 0; i < 120; i++) {
    const opts = neighbors(blankIdx, n).filter((p) => p !== prevBlank);
    const pool = opts.length ? opts : neighbors(blankIdx, n);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next === undefined) break;
    board[blankIdx] = board[next]!;
    board[next] = BLANK;
    prevBlank = blankIdx;
    blankIdx = next;
  }
  return board;
}

function isSolved(board: number[]): boolean {
  for (let i = 0; i < board.length - 1; i++) if (board[i] !== i) return false;
  return board[board.length - 1] === BLANK;
}

function findBlank(board: number[]): number {
  return board.indexOf(BLANK);
}

const SlidingTilePuzzle = memo(function SlidingTilePuzzle({
  difficulty,
  onSolve,
  autoSolveSignal,
}: PuzzleProps) {
  const n = SIZES[difficulty] ?? 3;
  const total = n * n;
  const [board, setBoard] = useState<number[]>(() => shuffleBoard(n));
  const solved = useMemo(() => isSolved(board), [board]);

  useEffect(() => {
    if (solved) {
      const t = window.setTimeout(onSolve, 500);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [solved, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      setBoard(Array.from({ length: total }, (_, i) => (i === total - 1 ? BLANK : i)));
    }
  }, [autoSolveSignal, total]);

  const moveTileAt = useCallback(
    (clickedIdx: number) => {
      setBoard((prev) => {
        const blankIdx = findBlank(prev);
        if (blankIdx < 0) return prev;
        const br = Math.floor(blankIdx / n);
        const bc = blankIdx % n;
        const cr = Math.floor(clickedIdx / n);
        const cc = clickedIdx % n;
        if (br !== cr && bc !== cc) return prev;
        const next = prev.slice();
        if (br === cr) {
          // shift along row
          const dir = bc < cc ? 1 : -1;
          for (let c = bc; c !== cc; c += dir) {
            next[c + br * n] = next[c + dir + br * n]!;
          }
          next[clickedIdx] = BLANK;
        } else {
          const dir = br < cr ? 1 : -1;
          for (let r = br; r !== cr; r += dir) {
            next[r * n + bc] = next[(r + dir) * n + bc]!;
          }
          next[clickedIdx] = BLANK;
        }
        return next;
      });
    },
    [n]
  );

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Tap a piece in the same row or column as the gap to slide it. Reassemble the photo.
      </p>
      <div
        className="mx-auto"
        style={{
          width: `min(80vw, ${n * 90}px)`,
          height: `min(80vw, ${n * 90}px)`,
          position: 'relative',
          background:
            'radial-gradient(circle at center, #1a2226 0%, #06090b 100%)',
          border: '1px solid #3a4850',
          borderRadius: 12,
          boxShadow: 'inset 0 0 30px rgba(0,0,0,0.7)',
        }}
      >
        {board.map((tileId, gridIdx) => {
          if (tileId === BLANK) return null;
          const r = Math.floor(gridIdx / n);
          const c = gridIdx % n;
          const tr = Math.floor(tileId / n);
          const tc = tileId % n;
          return (
            <button
              key={tileId}
              onClick={() => moveTileAt(gridIdx)}
              aria-label={`tile ${tileId + 1}`}
              className="absolute select-none rounded-md border border-noir-fog transition-all duration-200 ease-out"
              style={{
                left: `${(c / n) * 100}%`,
                top: `${(r / n) * 100}%`,
                width: `${100 / n}%`,
                height: `${100 / n}%`,
                background: `linear-gradient(135deg, hsl(${(tileId * 47) % 360} 22% 32%), hsl(${(tileId * 47 + 90) % 360} 18% 14%))`,
                color: 'var(--color-noir-paper)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 4px 8px rgba(0,0,0,0.4)',
              }}
            >
              <span className="absolute right-1 top-1 font-display text-[10px] tracking-widest text-noir-amber/80">
                R{tr + 1}C{tc + 1}
              </span>
              <span className="font-display text-2xl tracking-widest">{tileId + 1}</span>
            </button>
          );
        })}
      </div>
      {solved && <p className="text-center font-display tracking-widest text-noir-amber">PHOTO REASSEMBLED</p>}
    </div>
  );
});

export default SlidingTilePuzzle;
