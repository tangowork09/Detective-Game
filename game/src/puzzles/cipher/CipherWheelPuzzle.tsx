import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Caesar-style cipher wheel. Rotate inner ring to align letters; bottom row
 * shows decoded text. Solve = decode the target plaintext exactly.
 */

const PLAIN = 'THE CANNERY LOCKER 7';
const SHIFT = 7;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function encode(text: string, shift: number): string {
  return text
    .toUpperCase()
    .split('')
    .map((c) => {
      const i = ALPHABET.indexOf(c);
      return i < 0 ? c : ALPHABET[(i + shift) % 26];
    })
    .join('');
}

function decode(text: string, shift: number): string {
  return encode(text, ((-shift % 26) + 26) % 26);
}

const CIPHER_TEXT = encode(PLAIN, SHIFT);

const CipherWheelPuzzle = memo(function CipherWheelPuzzle({ onSolve, autoSolveSignal }: PuzzleProps) {
  const [shift, setShift] = useState(0);
  const decoded = useMemo(() => decode(CIPHER_TEXT, shift), [shift]);
  const solved = decoded === PLAIN;

  useEffect(() => {
    if (solved) {
      const t = window.setTimeout(onSolve, 600);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [solved, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) setShift(SHIFT);
  }, [autoSolveSignal]);

  const onKey = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setShift((s) => (s - 1 + 26) % 26);
    if (e.key === 'ArrowRight') setShift((s) => (s + 1) % 26);
  }, []);

  return (
    <div className="grid gap-4" onKeyDown={onKey} tabIndex={0}>
      <p className="font-body text-sm text-noir-paper/80">
        Rotate the inner ring until the message resolves. Use arrow keys or the buttons.
      </p>
      <div className="mx-auto grid place-items-center">
        <Wheel shift={shift} />
      </div>
      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => setShift((s) => (s - 1 + 26) % 26)}
          className="rounded border border-noir-fog px-3 py-1 hover:border-noir-amber"
        >
          ←
        </button>
        <span className="font-display text-lg tracking-widest text-noir-amber">SHIFT {shift}</span>
        <button
          onClick={() => setShift((s) => (s + 1) % 26)}
          className="rounded border border-noir-fog px-3 py-1 hover:border-noir-amber"
        >
          →
        </button>
      </div>
      <div className="grid gap-1 text-center font-handwriting text-xl">
        <span className="text-noir-paper/60">{CIPHER_TEXT}</span>
        <span className={solved ? 'text-noir-amber' : 'text-noir-paper'}>{decoded}</span>
      </div>
      {solved && <p className="text-center font-display tracking-widest text-noir-amber">DECODED</p>}
    </div>
  );
});

export default CipherWheelPuzzle;

function Wheel({ shift }: { shift: number }) {
  const size = 240;
  const r1 = 110;
  const r2 = 80;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={r1} fill="none" stroke="var(--color-noir-fog)" strokeWidth={2} />
      <circle cx={size / 2} cy={size / 2} r={r2} fill="none" stroke="var(--color-noir-amber)" strokeWidth={2} />
      {ALPHABET.split('').map((c, i) => {
        const a = (i / 26) * Math.PI * 2 - Math.PI / 2;
        const x = size / 2 + Math.cos(a) * (r1 - 12);
        const y = size / 2 + Math.sin(a) * (r1 - 12);
        return (
          <text key={`o${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--color-noir-paper)" fontFamily="var(--font-display)" fontSize="13">
            {c}
          </text>
        );
      })}
      {ALPHABET.split('').map((c, i) => {
        const a = ((i - shift) / 26) * Math.PI * 2 - Math.PI / 2;
        const x = size / 2 + Math.cos(a) * (r2 - 14);
        const y = size / 2 + Math.sin(a) * (r2 - 14);
        return (
          <text key={`i${i}`} x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--color-noir-amber)" fontFamily="var(--font-display)" fontSize="12">
            {c}
          </text>
        );
      })}
      <line x1={size / 2} y1={4} x2={size / 2} y2={20} stroke="var(--color-noir-blood)" strokeWidth={3} />
    </svg>
  );
}
