import { lazy } from 'react';
import type { PuzzleComponent } from './IPuzzle';
import type { PuzzleId } from '@/core/types';

const PIPE = lazy(() => import('./pipe/PipePuzzle'));
const SLIDING = lazy(() => import('./slidingTile/SlidingTilePuzzle'));
const CIPHER = lazy(() => import('./cipher/CipherWheelPuzzle'));
const PARKING = lazy(() => import('./parkingLot/ParkingLotPuzzle'));
const LOCKPICK = lazy(() => import('./lockpick/LockpickPuzzle'));
const SPECTROGRAM = lazy(() => import('./audioSpectrogram/AudioSpectrogramPuzzle'));
const CHESS = lazy(() => import('./chess/ChessPuzzle'));
const SAFE = lazy(() => import('./safe/SafePuzzle'));
const MIRROR = lazy(() => import('./mirrorBeam/MirrorBeamPuzzle'));
const CONST = lazy(() => import('./constellation/ConstellationPuzzle'));
const MUSIC = lazy(() => import('./musicBox/MusicBoxPuzzle'));
const WIRE = lazy(() => import('./wireDefuse/WireDefusePuzzle'));
const MEMORY = lazy(() => import('./memoryPairs/MemoryPairsPuzzle'));
const FINAL = lazy(() => import('./finalCipher/FinalCipherPuzzle'));

const REGISTRY: Record<PuzzleId, PuzzleComponent> = {
  pipe: PIPE as unknown as PuzzleComponent,
  sliding_tile: SLIDING as unknown as PuzzleComponent,
  cipher_wheel: CIPHER as unknown as PuzzleComponent,
  parking_lot: PARKING as unknown as PuzzleComponent,
  lockpick: LOCKPICK as unknown as PuzzleComponent,
  audio_spectrogram: SPECTROGRAM as unknown as PuzzleComponent,
  chess: CHESS as unknown as PuzzleComponent,
  safe: SAFE as unknown as PuzzleComponent,
  mirror_beam: MIRROR as unknown as PuzzleComponent,
  constellation: CONST as unknown as PuzzleComponent,
  music_box: MUSIC as unknown as PuzzleComponent,
  wire_defuse: WIRE as unknown as PuzzleComponent,
  memory_pairs: MEMORY as unknown as PuzzleComponent,
  final_cipher: FINAL as unknown as PuzzleComponent,
};

export function getPuzzleComponent(id: PuzzleId): PuzzleComponent | null {
  return REGISTRY[id] ?? null;
}

export function registerPuzzle(id: PuzzleId, component: PuzzleComponent): void {
  REGISTRY[id] = component;
}
