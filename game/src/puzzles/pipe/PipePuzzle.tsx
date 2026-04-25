import { memo, useEffect, useMemo, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Tutorial puzzle: tap a tile to rotate. Reach an open path from source -> drain.
 * Tiny BFS on the grid to verify connectivity. Touch + keyboard friendly.
 */
type TileKind = 'empty' | 'h' | 'v' | 'tl' | 'tr' | 'bl' | 'br' | 'src' | 'sink';
type Dir = 'N' | 'S' | 'E' | 'W';

const SHAPES: Record<TileKind, Dir[]> = {
  empty: [],
  h: ['E', 'W'],
  v: ['N', 'S'],
  tl: ['N', 'W'],
  tr: ['N', 'E'],
  bl: ['S', 'W'],
  br: ['S', 'E'],
  src: ['E'],
  sink: ['W'],
};

const ROTATE: Record<TileKind, TileKind> = {
  empty: 'empty',
  h: 'v',
  v: 'h',
  tl: 'tr',
  tr: 'br',
  br: 'bl',
  bl: 'tl',
  src: 'src',
  sink: 'sink',
};

interface Cell {
  kind: TileKind;
  fixed: boolean;
}

const W = 5;
const H = 4;

function makeBoard(): Cell[] {
  // Layout designed so a solution exists with a few rotations needed
  const map: TileKind[] = [
    'src', 'h',  'tl', 'empty', 'empty',
    'empty','empty','v','empty', 'empty',
    'empty','empty','tr','h',    'sink',
    'empty','empty','empty','empty','empty',
  ];
  return map.map((k, i) => {
    const row = Math.floor(i / W);
    const col = i % W;
    const fixed = k === 'src' || k === 'sink';
    // randomize rotation of non-fixed pieces
    let kind = k;
    if (!fixed && kind !== 'empty') {
      const turns = (col + row) % 4;
      for (let t = 0; t < turns; t++) kind = ROTATE[kind];
    }
    return { kind, fixed };
  });
}

const OPP: Record<Dir, Dir> = { N: 'S', S: 'N', E: 'W', W: 'E' };
const DELTA: Record<Dir, [number, number]> = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

function isConnected(grid: Cell[]): boolean {
  const idx = (x: number, y: number) => y * W + x;
  let srcIx = -1;
  let sinkIx = -1;
  grid.forEach((c, i) => {
    if (c.kind === 'src') srcIx = i;
    if (c.kind === 'sink') sinkIx = i;
  });
  if (srcIx < 0 || sinkIx < 0) return false;
  const seen = new Set<number>();
  const stack: number[] = [srcIx];
  while (stack.length) {
    const i = stack.pop()!;
    if (seen.has(i)) continue;
    seen.add(i);
    if (i === sinkIx) return true;
    const cell = grid[i]!;
    const x = i % W;
    const y = Math.floor(i / W);
    for (const dir of SHAPES[cell.kind]) {
      const [dx, dy] = DELTA[dir];
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      const ni = idx(nx, ny);
      const nCell = grid[ni]!;
      if (SHAPES[nCell.kind].includes(OPP[dir])) stack.push(ni);
    }
  }
  return false;
}

const PipePuzzle = memo(function PipePuzzle({ onSolve, autoSolveSignal }: PuzzleProps) {
  const [grid, setGrid] = useState<Cell[]>(() => makeBoard());
  const solved = useMemo(() => isConnected(grid), [grid]);

  useEffect(() => {
    if (solved) {
      const t = window.setTimeout(onSolve, 400);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [solved, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      // Force-solve by setting a known-good board
      setGrid([
        { kind: 'src', fixed: true }, { kind: 'h', fixed: false }, { kind: 'br', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false },
        { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'v', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false },
        { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'tr', fixed: false }, { kind: 'h', fixed: false }, { kind: 'sink', fixed: true },
        { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false }, { kind: 'empty', fixed: false },
      ]);
    }
  }, [autoSolveSignal]);

  const rotate = (i: number) => {
    setGrid((g) => g.map((c, j) => (j === i && !c.fixed ? { ...c, kind: ROTATE[c.kind] } : c)));
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Tap a pipe to rotate. Get the line from <span className="text-noir-amber">SRC</span> to{' '}
        <span className="text-noir-amber">SINK</span>.
      </p>
      <div
        className="mx-auto grid"
        style={{ gridTemplateColumns: `repeat(${W}, 56px)`, gridTemplateRows: `repeat(${H}, 56px)`, gap: 4 }}
      >
        {grid.map((c, i) => (
          <button
            key={i}
            onClick={() => rotate(i)}
            disabled={c.fixed}
            className={`flex items-center justify-center rounded border ${
              c.fixed ? 'cursor-default border-noir-amber bg-noir-amber/20' : 'border-noir-fog bg-noir-bg hover:border-noir-amber'
            }`}
            aria-label={`tile ${i} ${c.kind}`}
          >
            <PipeGlyph kind={c.kind} active={solved} />
          </button>
        ))}
      </div>
      {solved ? (
        <p className="text-center font-display tracking-widest text-noir-amber">CONNECTED</p>
      ) : (
        <p className="text-center font-body text-xs text-noir-paper/50">
          Hint: corners turn 90°. The straight pipes alternate horizontal/vertical.
        </p>
      )}
    </div>
  );
});

export default PipePuzzle;

function PipeGlyph({ kind, active }: { kind: TileKind; active: boolean }) {
  const stroke = active ? 'var(--color-noir-amber)' : 'var(--color-noir-paper)';
  const sw = 6;
  const cx = 28;
  const cy = 28;
  const half = 24;
  if (kind === 'empty') return <span className="text-xs text-noir-fog">·</span>;
  if (kind === 'src') return <span className="font-display text-xs tracking-widest text-noir-amber">SRC</span>;
  if (kind === 'sink') return <span className="font-display text-xs tracking-widest text-noir-amber">END</span>;
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden>
      {kind === 'h' && <line x1={cx - half} y1={cy} x2={cx + half} y2={cy} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />}
      {kind === 'v' && <line x1={cx} y1={cy - half} x2={cx} y2={cy + half} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />}
      {kind === 'tl' && (
        <path d={`M ${cx - half} ${cy} L ${cx} ${cy} L ${cx} ${cy - half}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {kind === 'tr' && (
        <path d={`M ${cx + half} ${cy} L ${cx} ${cy} L ${cx} ${cy - half}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {kind === 'bl' && (
        <path d={`M ${cx - half} ${cy} L ${cx} ${cy} L ${cx} ${cy + half}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {kind === 'br' && (
        <path d={`M ${cx + half} ${cy} L ${cx} ${cy} L ${cx} ${cy + half}`} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
