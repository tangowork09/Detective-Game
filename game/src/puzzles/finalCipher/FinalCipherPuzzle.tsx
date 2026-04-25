import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';
import { useNotebookStore } from '@/state/notebookStore';
import { useGameStore } from '@/state/gameStore';

/**
 * Boss Phase 3 — the founding cipher. If the player collected the optional
 * matchbook clue, the wheel auto-aligns. Otherwise: brute-force unlock with
 * 7 rotations matching the seven families.
 */

const SHIFT = 7;
const PLAIN = 'CLARA VALE LIVES';
const cipher = encode(PLAIN, SHIFT);

function encode(text: string, shift: number): string {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return text.toUpperCase().split('').map((c) => {
    const i = A.indexOf(c);
    return i < 0 ? c : A[(i + shift) % 26];
  }).join('');
}

const FinalCipherPuzzle = memo(function FinalCipher({ onSolve, autoSolveSignal }: PuzzleProps) {
  const hasFoundingCipher = useNotebookStore((s) => s.hasClue('founding_cipher'));
  const setEnding = useGameStore((s) => s.setEnding);
  const [shift, setShift] = useState(hasFoundingCipher ? SHIFT : 0);
  const decoded = encode(cipher, ((-shift % 26) + 26) % 26);
  const solved = decoded === PLAIN;

  useEffect(() => {
    if (solved) {
      const ending = hasFoundingCipher ? 'A_justice' : 'B_mercy';
      setEnding(ending);
      const t = window.setTimeout(onSolve, 900);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [solved, hasFoundingCipher, setEnding, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      setEnding('C_ash');
      setShift(SHIFT);
    }
  }, [autoSolveSignal, setEnding]);

  return (
    <div className="grid gap-4">
      <p className="font-body text-sm text-noir-paper/80">
        {hasFoundingCipher
          ? 'The matchbook key snaps into place. Turn the wheel to the founding shift.'
          : 'You don\'t have the founding cipher. Guess the shift before the eclipse peaks.'}
      </p>
      <div className="grid place-items-center font-handwriting text-3xl text-noir-amber">{decoded}</div>
      <div className="mx-auto flex items-center gap-3">
        <button onClick={() => setShift((s) => (s - 1 + 26) % 26)} className="rounded border border-noir-fog px-3 py-1">←</button>
        <span className="font-display text-lg tracking-widest text-noir-amber">SHIFT {shift}</span>
        <button onClick={() => setShift((s) => (s + 1) % 26)} className="rounded border border-noir-fog px-3 py-1">→</button>
      </div>
      {solved && <p className="text-center font-display tracking-widest text-noir-amber">SHE LIVES.</p>}
    </div>
  );
});

export default FinalCipherPuzzle;
