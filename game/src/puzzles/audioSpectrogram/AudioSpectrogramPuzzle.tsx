import { memo, useEffect, useState } from 'react';
import type { PuzzleProps } from '../IPuzzle';

/**
 * Audio spectrogram clean-up. Three frequency bands have noise/voice mixed.
 * Drag the band sliders into the green target windows to isolate Clara.
 */

interface Band {
  id: string;
  label: string;
  target: number; // 0..100, ideal slider value
  tolerance: number;
  cur: number;
}

const Spec = memo(function AudioSpectrogramPuzzle({ onSolve, autoSolveSignal }: PuzzleProps) {
  const [bands, setBands] = useState<Band[]>(() => [
    { id: 'low', label: 'LOW (rumble)', target: 18, tolerance: 8, cur: 70 },
    { id: 'mid', label: 'MID (voice)', target: 64, tolerance: 6, cur: 30 },
    { id: 'hi',  label: 'HIGH (hiss)', target: 22, tolerance: 8, cur: 80 },
  ]);

  const allInRange = bands.every((b) => Math.abs(b.cur - b.target) <= b.tolerance);

  useEffect(() => {
    if (allInRange) {
      const t = window.setTimeout(onSolve, 700);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [allInRange, onSolve]);

  useEffect(() => {
    if (autoSolveSignal && autoSolveSignal > 0) {
      setBands((bs) => bs.map((b) => ({ ...b, cur: b.target })));
    }
  }, [autoSolveSignal]);

  const update = (id: string, v: number) => {
    setBands((bs) => bs.map((b) => (b.id === id ? { ...b, cur: v } : b)));
  };

  // visualizer wave
  return (
    <div className="grid gap-4">
      <p className="font-body text-sm text-noir-paper/80">
        Match each band's slider to its green target window. When all three lock, the voice resolves.
      </p>
      <div className="rounded-lg border border-noir-fog bg-noir-bg/60 p-3">
        <Wave bands={bands} />
      </div>
      <div className="grid gap-3">
        {bands.map((b) => {
          const inRange = Math.abs(b.cur - b.target) <= b.tolerance;
          return (
            <div key={b.id} className="grid gap-1">
              <div className="flex items-center justify-between font-display text-xs tracking-widest">
                <span className="text-noir-paper/80">{b.label}</span>
                <span className={inRange ? 'text-noir-amber' : 'text-noir-paper/40'}>
                  {inRange ? 'LOCKED' : 'DRIFTING'}
                </span>
              </div>
              <div className="relative h-7 w-full">
                <div
                  className="absolute top-1 h-5 rounded bg-noir-amber/30"
                  style={{ left: `${b.target - b.tolerance}%`, width: `${b.tolerance * 2}%` }}
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={b.cur}
                  onChange={(e) => update(b.id, Number(e.target.value))}
                  className="absolute inset-0 h-7 w-full appearance-none bg-transparent"
                  aria-label={b.label}
                />
              </div>
            </div>
          );
        })}
      </div>
      {allInRange && (
        <p className="text-center font-handwriting text-2xl text-noir-amber">"Look for the keeper of the light."</p>
      )}
    </div>
  );
});

function Wave({ bands }: { bands: Band[] }) {
  const noise = bands[0]!.cur + bands[2]!.cur;
  const voice = 100 - Math.abs(bands[1]!.cur - 64);
  return (
    <svg width="100%" height="60" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
      {Array.from({ length: 80 }).map((_, i) => {
        const x = (i / 80) * 200;
        const noiseAmp = (noise / 200) * 18 * Math.sin(i * 1.7);
        const voiceAmp = (voice / 100) * 14 * Math.sin(i * 0.4 + 1.2);
        const y = 30 + noiseAmp + voiceAmp;
        return <rect key={i} x={x} y={Math.min(y, 30)} width="2" height={Math.max(2, Math.abs(y - 30) * 2)} fill="#d9a86c" opacity={0.7} />;
      })}
    </svg>
  );
}

export default Spec;
