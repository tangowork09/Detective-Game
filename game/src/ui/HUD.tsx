import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/state/gameStore';
import { useMonetizationStore, RESOLVE_MAX } from '@/state/monetizationStore';
import { CHAPTERS } from '@/data/chapters';
import { SfxBank } from '@/audio/SfxBank';

export function HUD() {
  const chapterId = useGameStore((s) => s.chapterId);
  const sceneId = useGameStore((s) => s.sceneId);
  const toggleNotebook = useGameStore((s) => s.toggleNotebook);
  const togglePause = useGameStore((s) => s.togglePause);
  const setStoreOpen = useGameStore((s) => s.setStoreOpen);
  const resolveCurrent = useMonetizationStore((s) => s.resolveCurrent);
  const tokens = useMonetizationStore((s) => s.tokens);
  const ownsDE = useMonetizationStore((s) => s.ownsDetectiveEdition);
  const ensureChapterHints = useMonetizationStore((s) => s.ensureChapterHints);
  const cigChapter = useMonetizationStore((s) => s.cigarettesByChapter[chapterId] ?? 0);
  const cigBonus = useMonetizationStore((s) => s.cigaretteBonus);
  const tickRegen = useMonetizationStore((s) => s.tickRegen);
  const resetAdCounters = useMonetizationStore((s) => s.resetAdCountersIfNewDay);

  useEffect(() => {
    ensureChapterHints(chapterId);
  }, [chapterId, ensureChapterHints]);

  useEffect(() => {
    const id = window.setInterval(() => {
      tickRegen();
      resetAdCounters();
    }, 30_000);
    tickRegen();
    return () => window.clearInterval(id);
  }, [tickRegen, resetAdCounters]);

  if (sceneId === 'main_menu') return null;

  const chapter = CHAPTERS[chapterId];
  const totalCig = cigChapter + cigBonus;

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between p-3 sm:p-4"
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="pointer-events-auto rounded-xl border border-noir-amber/20 bg-gradient-to-br from-noir-shadow/90 to-noir-bg/80 px-4 py-2 backdrop-blur"
        style={{ boxShadow: '0 0 24px rgba(217,168,108,0.08)' }}
      >
        <div className="font-display text-xs tracking-[0.3em] text-noir-amber/80">{chapter.title}</div>
        <div className="font-handwriting text-sm text-noir-paper/80">{chapter.subtitle}</div>
      </motion.div>
      <motion.div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-noir-fog/60 bg-gradient-to-br from-noir-shadow/90 to-noir-bg/80 px-3 py-2 backdrop-blur">
        <ResolveBar current={resolveCurrent} max={RESOLVE_MAX} unlimited={ownsDE} />
        <span className="font-display text-sm text-noir-paper/80" aria-label="Cigarette hints remaining">
          🚬 {ownsDE ? '∞' : totalCig}
        </span>
        <motion.span
          key={tokens}
          initial={{ scale: 1.4, color: '#f1e7d3' }}
          animate={{ scale: 1, color: '#d9a86c' }}
          transition={{ duration: 0.3 }}
          className="font-display text-sm"
          aria-label="Tokens"
        >
          ◈ {tokens}
        </motion.span>
        <HudButton onClick={toggleNotebook}>NOTEBOOK</HudButton>
        <HudButton onClick={() => setStoreOpen(true)}>STORE</HudButton>
        <HudButton onClick={togglePause} aria-label="Pause">⏸</HudButton>
      </motion.div>
    </motion.div>
  );
}

function HudButton({
  children,
  onClick,
  'aria-label': ariaLabel,
}: {
  children: React.ReactNode;
  onClick: () => void;
  'aria-label'?: string;
}) {
  return (
    <motion.button
      whileHover={{ y: -1, borderColor: '#d9a86c' }}
      whileTap={{ scale: 0.95 }}
      onHoverStart={() => SfxBank.play('ui_hover')}
      onClick={() => {
        SfxBank.play('ui_click');
        onClick();
      }}
      aria-label={ariaLabel}
      className="rounded border border-noir-fog px-2 py-1 font-display text-xs tracking-widest"
    >
      {children}
    </motion.button>
  );
}

function ResolveBar({ current, max, unlimited }: { current: number; max: number; unlimited: boolean }) {
  if (unlimited) return <span className="font-display text-noir-amber" aria-label="Unlimited resolve">♥ ∞</span>;
  return (
    <div className="flex items-center gap-1" aria-label={`Resolve ${current} of ${max}`}>
      <AnimatePresence>
        {Array.from({ length: max }).map((_, i) => {
          const filled = i < current;
          return (
            <motion.span
              key={i}
              initial={false}
              animate={
                filled
                  ? { scaleY: 1, opacity: 1, backgroundColor: '#b8413a' }
                  : { scaleY: 0.4, opacity: 0.3, backgroundColor: '#2a3640' }
              }
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="inline-block h-3 w-2 rounded-sm"
              style={{ transformOrigin: 'bottom' }}
            />
          );
        })}
      </AnimatePresence>
    </div>
  );
}
