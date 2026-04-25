import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Mate-in-2: Knight to f6, then Queen to h7. Player just plays the right
 * white moves; black response is canned. We don't simulate full chess —
 * we accept exact target squares.
 */

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

interface Piece {
  side: 'w' | 'b';
  kind: 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
  sq: string;
}

const INITIAL: Piece[] = [
  { side: 'w', kind: 'K', sq: 'g1' },
  { side: 'w', kind: 'Q', sq: 'd1' },
  { side: 'w', kind: 'N', sq: 'g4' },
  { side: 'w', kind: 'P', sq: 'h2' },
  { side: 'w', kind: 'P', sq: 'g2' },
  { side: 'b', kind: 'K', sq: 'h8' },
  { side: 'b', kind: 'P', sq: 'g7' },
  { side: 'b', kind: 'R', sq: 'a8' },
];

const GLYPHS: Record<string, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

const ChessPuzzle = memo(function ChessPuzzle({ onSolve, autoSolveSignal }: PuzzleProps) {
  const [pieces, setPieces] = useState<Piece[]>(INITIAL);
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hint, setHint] = useState('White to move. Mate in two.');

  useEffect(() => {
    if (phase === 2) {
      const t = window.setTimeout(onSolve, 800);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      setPhase(2);
    }
  }, [autoSolveSignal]);

  const onSquareClick = (sq: string) => {
    if (phase === 2) return;
    if (selected) {
      // attempt move
      if (phase === 0) {
        const n = pieces.find((p) => p.sq === selected && p.kind === 'N' && p.side === 'w');
        if (n && sq === 'f6') {
          setPieces((ps) => ps.map((p) => (p === n ? { ...p, sq: 'f6' } : p)));
          setHint("Black plays …Rb8 (forced). Now find the kill.");
          setSelected(null);
          setPhase(1);
          return;
        }
      } else if (phase === 1) {
        const q = pieces.find((p) => p.sq === selected && p.kind === 'Q' && p.side === 'w');
        if (q && sq === 'h7') {
          setPieces((ps) => ps.map((p) => (p === q ? { ...p, sq: 'h7' } : p)));
          setHint('Mate. Combo: F · 6 · H · 7.');
          setPhase(2);
          return;
        }
      }
      setHint('Not the move. Look harder.');
      setSelected(null);
      return;
    }
    const piece = pieces.find((p) => p.sq === sq && p.side === 'w');
    if (piece) setSelected(sq);
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        White to move. Mate in two. The combo for the safe is the move squares concatenated.
      </p>
      <div
        className="mx-auto"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', width: 'min(80vw, 480px)', aspectRatio: '1', boxShadow: '0 12px 30px rgba(0,0,0,0.6)' }}
      >
        {Array.from({ length: 64 }).map((_, i) => {
          const file = FILES[i % 8]!;
          const rank = 8 - Math.floor(i / 8);
          const sq = `${file}${rank}`;
          const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
          const piece = pieces.find((p) => p.sq === sq);
          const isSelected = selected === sq;
          return (
            <button
              key={sq}
              onClick={() => onSquareClick(sq)}
              className="relative grid place-items-center font-display text-3xl"
              style={{
                background: dark ? '#3a2a1c' : '#e6d3a8',
                color: piece?.side === 'w' ? '#f1e7d3' : '#1a1410',
                outline: isSelected ? '3px solid #d9a86c' : 'none',
              }}
              aria-label={sq}
            >
              {piece && GLYPHS[piece.side + piece.kind]}
              <span className="absolute bottom-0 right-1 font-body text-[8px] opacity-50">{sq}</span>
            </button>
          );
        })}
      </div>
      <p className="text-center font-handwriting text-lg text-noir-paper">{hint}</p>
    </div>
  );
});

export default ChessPuzzle;
