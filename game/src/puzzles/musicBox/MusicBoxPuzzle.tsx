import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';
import { SfxBank } from '@/audio/SfxBank';

/**
 * Pressure-plate sequence — step on tiles in the order of the music-box
 * melody. The melody plays first; player repeats. Three notes, then five.
 */

const MELODY: number[] = [2, 0, 4, 1, 3, 0, 4];
const TILE_TONES = ['C', 'D', 'E', 'F', 'G'];

const MusicBoxPuzzle = memo(function MusicBox({ onSolve, onFail, autoSolveSignal }: PuzzleProps) {
  const [step, setStep] = useState(0);
  const [glow, setGlow] = useState<number | null>(null);
  const [phase, setPhase] = useState<'listen' | 'play' | 'done'>('listen');

  // play melody back
  useEffect(() => {
    if (phase !== 'listen') return;
    let i = 0;
    const id = window.setInterval(() => {
      const tile = MELODY[i] ?? null;
      setGlow(tile);
      SfxBank.play('clue_found');
      i++;
      if (i >= MELODY.length) {
        window.clearInterval(id);
        window.setTimeout(() => {
          setGlow(null);
          setPhase('play');
        }, 600);
      }
    }, 520);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') {
      const t = window.setTimeout(onSolve, 600);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [phase, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) setPhase('done');
  }, [autoSolveSignal]);

  const press = (tile: number) => {
    if (phase !== 'play') return;
    SfxBank.play('clue_found');
    if (MELODY[step] === tile) {
      setGlow(tile);
      window.setTimeout(() => setGlow(null), 200);
      const next = step + 1;
      if (next >= MELODY.length) setPhase('done');
      else setStep(next);
    } else {
      setStep(0);
      setPhase('listen');
      onFail();
    }
  };

  return (
    <div className="grid gap-3">
      <p className="font-body text-sm text-noir-paper/80">
        Listen to the melody, then step on the plates in order. Wrong note = the floor resets.
      </p>
      <div className="mx-auto flex gap-3">
        {TILE_TONES.map((tone, i) => (
          <button
            key={i}
            onClick={() => press(i)}
            disabled={phase !== 'play'}
            className="grid h-28 w-16 place-items-end rounded border-2 border-noir-fog bg-gradient-to-b from-noir-bg to-black p-2 font-display text-noir-amber transition-all duration-150"
            style={{
              boxShadow: glow === i ? '0 0 30px rgba(217,168,108,0.8)' : 'inset 0 0 14px rgba(0,0,0,0.7)',
              transform: glow === i ? 'translateY(2px)' : 'none',
              borderColor: glow === i ? '#d9a86c' : undefined,
            }}
            aria-label={`plate ${tone}`}
          >
            {tone}
          </button>
        ))}
      </div>
      <p className="text-center font-display text-xs tracking-widest text-noir-paper/60">
        {phase === 'listen' ? 'LISTEN…' : phase === 'play' ? `STEP ${step + 1} / ${MELODY.length}` : 'CORRECT'}
      </p>
    </div>
  );
});

export default MusicBoxPuzzle;
