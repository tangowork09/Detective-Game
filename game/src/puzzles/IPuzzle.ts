import type { ComponentType } from 'react';
import type { Difficulty, PuzzleId } from '@/core/types';

export interface PuzzleProps {
  puzzleId: PuzzleId;
  difficulty: Difficulty;
  onSolve: () => void;
  onFail: () => void;
  onClose: () => void;
  /** When the rage-net auto-solves; lets puzzle play victory state. */
  autoSolveSignal?: number;
}

/**
 * IPuzzle is registered by id; PuzzleHost mounts whichever component is keyed.
 * Open-Closed: add new puzzles by registering, never modifying the host.
 */
export type PuzzleComponent = ComponentType<PuzzleProps>;
