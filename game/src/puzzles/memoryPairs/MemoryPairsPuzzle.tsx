import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Memory pairs — match Society medallions to expose Pike's accomplices.
 */

const SYMBOLS = ['☼', '☾', '⚓', '☩', '⚔', '✦', '⚝', '⚿'];

interface Card {
  id: number;
  symbol: string;
  flipped: boolean;
  matched: boolean;
}

function shuffleDeck(): Card[] {
  const pairs = [...SYMBOLS, ...SYMBOLS];
  pairs.sort(() => Math.random() - 0.5);
  return pairs.map((s, i) => ({ id: i, symbol: s, flipped: false, matched: false }));
}

const MemoryPairsPuzzle = memo(function Mem({ onSolve, autoSolveSignal }: PuzzleProps) {
  const [cards, setCards] = useState<Card[]>(shuffleDeck);
  const [pick, setPick] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);

  const allMatched = cards.every((c) => c.matched);
  useEffect(() => {
    if (allMatched) {
      const t = window.setTimeout(onSolve, 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [allMatched, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      setCards((cs) => cs.map((c) => ({ ...c, matched: true, flipped: true })));
    }
  }, [autoSolveSignal]);

  const flip = (id: number) => {
    if (busy) return;
    const card = cards.find((c) => c.id === id);
    if (!card || card.flipped || card.matched) return;
    const newPick = [...pick, id];
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, flipped: true } : c)));
    setPick(newPick);
    if (newPick.length === 2) {
      setBusy(true);
      const [a, b] = newPick;
      const ca = cards.find((c) => c.id === a);
      const cb = cards.find((c) => c.id === b);
      window.setTimeout(() => {
        if (ca && cb && ca.symbol === cb.symbol) {
          setCards((cs) => cs.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)));
        } else {
          setCards((cs) => cs.map((c) => (c.id === a || c.id === b ? { ...c, flipped: false } : c)));
        }
        setPick([]);
        setBusy(false);
      }, 700);
    }
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Match the medallions. Each pair you uncover names an accomplice.
      </p>
      <div className="mx-auto grid grid-cols-4 gap-3" style={{ width: 'min(80vw, 420px)' }}>
        {cards.map((c) => (
          <button
            key={c.id}
            onClick={() => flip(c.id)}
            className="relative aspect-square rounded-lg border border-noir-amber/30 transition-transform duration-300"
            style={{ transformStyle: 'preserve-3d', transform: c.flipped || c.matched ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
            aria-label={`card ${c.id}`}
          >
            <div
              className="absolute inset-0 grid place-items-center rounded-lg bg-gradient-to-br from-noir-bg to-noir-shadow"
              style={{ backfaceVisibility: 'hidden', boxShadow: 'inset 0 0 16px rgba(0,0,0,0.7)' }}
            >
              <span className="font-display text-noir-amber/60">◈</span>
            </div>
            <div
              className="absolute inset-0 grid place-items-center rounded-lg bg-gradient-to-br from-noir-amber/20 to-noir-shadow"
              style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            >
              <span className="font-display text-3xl text-noir-amber" style={{ textShadow: '0 0 10px rgba(217,168,108,0.6)' }}>{c.symbol}</span>
            </div>
          </button>
        ))}
      </div>
      {allMatched && <p className="text-center font-display tracking-widest text-noir-amber">SEVEN UNMASKED</p>}
    </div>
  );
});

export default MemoryPairsPuzzle;
