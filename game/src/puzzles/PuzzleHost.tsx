import { Suspense, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/state/gameStore';
import { useMonetizationStore } from '@/state/monetizationStore';
import { useSettingsStore } from '@/state/settingsStore';
import { EventBus } from '@/core/EventBus';
import { getPuzzleComponent } from './registry';
import { SfxBank } from '@/audio/SfxBank';
import type { PuzzleId } from '@/core/types';

interface OpenState {
  puzzleId: PuzzleId;
  chapterId: string;
}

export function PuzzleHost() {
  const [open, setOpen] = useState<OpenState | null>(null);
  const [autoSolveTick, setAutoSolveTick] = useState(0);
  const difficulty = useSettingsStore((s) => s.difficulty);
  const accessibility = useSettingsStore((s) => s.accessibilityMode);
  const setPaused = useGameStore((s) => s.setPaused);
  const m = useMonetizationStore.getState;

  useEffect(() => {
    const offOpen = EventBus.on('puzzle:open', ({ puzzleId, chapterId }) => {
      setOpen({ puzzleId: puzzleId as PuzzleId, chapterId });
      setPaused(true);
    });
    return () => {
      offOpen();
    };
  }, [setPaused]);

  const Puzzle = open ? getPuzzleComponent(open.puzzleId) : null;

  const handleSolve = () => {
    if (!open) return;
    EventBus.emit('puzzle:solved', { puzzleId: open.puzzleId });
    m().resetRageFor(open.puzzleId);
    setOpen(null);
    setPaused(false);
  };

  const handleFail = () => {
    if (!open) return;
    const { offerFreeSkip, offerFreeHint } = m().registerPuzzleFailure(open.puzzleId);
    if (offerFreeHint) {
      EventBus.emit('toast', { message: 'Adrian: "Maybe a cigarette will help."', tone: 'info' });
    }
    if (offerFreeSkip) {
      m().addCigaretteBonus(1);
      EventBus.emit('toast', { message: 'Detective Reed got a tip. Free skip available.', tone: 'success' });
      setAutoSolveTick((t) => t + 1);
    } else if (!accessibility) {
      m().loseResolve(open.puzzleId);
    }
  };

  const handleClose = () => {
    SfxBank.play('ui_click');
    setOpen(null);
    setPaused(false);
  };

  return (
    <AnimatePresence>
      {open && Puzzle && (
        <motion.div
          key="puzzle"
          initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
          animate={{ opacity: 1, backdropFilter: 'blur(8px)' }}
          exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/80"
        >
          <Suspense fallback={<PuzzleLoader />}>
            <PuzzleFrame puzzleId={open.puzzleId} onClose={handleClose} onSkip={handleSolve}>
              <Puzzle
                puzzleId={open.puzzleId}
                difficulty={accessibility ? 'detective' : difficulty}
                onSolve={handleSolve}
                onFail={handleFail}
                onClose={handleClose}
                autoSolveSignal={autoSolveTick}
              />
            </PuzzleFrame>
          </Suspense>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function PuzzleFrame({
  puzzleId,
  children,
  onClose,
  onSkip,
}: {
  puzzleId: string;
  children: React.ReactNode;
  onClose: () => void;
  onSkip: () => void;
}) {
  const title = useMemo(() => puzzleTitle(puzzleId), [puzzleId]);
  return (
    <motion.div
      initial={{ scale: 0.85, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.85, opacity: 0, y: 20 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="relative w-[min(96vw,900px)] max-h-[92vh] overflow-auto rounded-2xl border border-noir-amber/30 bg-gradient-to-br from-noir-shadow/95 to-noir-bg/95 p-4 shadow-[0_30px_80px_rgba(0,0,0,0.7)] sm:p-6"
      style={{ boxShadow: '0 0 0 1px rgba(217,168,108,0.25), 0 30px 80px rgba(0,0,0,0.8)' }}
    >
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          background:
            'radial-gradient(circle at top, rgba(217,168,108,0.10) 0%, transparent 60%)',
        }}
      />
      <div className="relative mb-3 flex items-center justify-between gap-3">
        <motion.h2
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="font-display text-xl tracking-[0.25em] text-noir-amber sm:text-2xl"
        >
          {title}
        </motion.h2>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={onSkip}
            title="Skip puzzle (test)"
            aria-label="Skip puzzle"
            className="rounded border border-noir-amber/60 bg-noir-amber/10 px-3 py-1 font-display text-xs tracking-[0.25em] text-noir-amber hover:bg-noir-amber/20"
          >
            SKIP ▸▸
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClose}
            aria-label="Close puzzle"
            className="rounded border border-noir-fog px-2 py-1 text-sm text-noir-paper hover:bg-noir-fog/40"
          >
            ✕
          </motion.button>
        </div>
      </div>
      <div className="relative">{children}</div>
    </motion.div>
  );
}

function PuzzleLoader() {
  return <div className="font-body text-noir-paper">Loading puzzle…</div>;
}

function puzzleTitle(id: string): string {
  const map: Record<string, string> = {
    pipe: 'Radiator — Pipe Connection',
    sliding_tile: 'Reassemble the Photo',
    cipher_wheel: "Decode Clara's Letter",
    parking_lot: 'Get the Mustang Out',
    lockpick: 'Pick the Lock',
    audio_spectrogram: 'Restore the Tape',
    chess: 'Mate in Two',
    safe: "Mayor's Safe",
    mirror_beam: 'Bend the Beam',
    constellation: 'Trace the Stars',
    music_box: 'The Music-Box Floor',
    wire_defuse: 'The Five Wires',
    memory_pairs: 'Unmask the Seven',
    final_cipher: 'The Founding Cipher',
  };
  return map[id] ?? id;
}
