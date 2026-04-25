import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/state/gameStore';
import { useNotebookStore } from '@/state/notebookStore';
import { CLUES } from '@/data/clues';
import { CHARACTERS } from '@/data/characters';
import { CorkboardTab } from './CorkboardTab';
import { SfxBank } from '@/audio/SfxBank';
import { ItemIcon } from '@/icons/ItemIcon';

export function Notebook() {
  const open = useGameStore((s) => s.notebookOpen);
  const setOpen = useGameStore((s) => s.setNotebookOpen);
  const tab = useNotebookStore((s) => s.activeTab);
  const setTab = useNotebookStore((s) => s.setTab);

  useEffect(() => {
    if (!open) return;
    SfxBank.play('page_turn');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="notebook"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-40 grid place-items-center bg-black/70 p-2 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Notebook"
        >
          <motion.div
            initial={{ rotateY: -90, opacity: 0, scale: 0.9 }}
            animate={{ rotateY: 0, opacity: 1, scale: 1 }}
            exit={{ rotateY: 90, opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 200, damping: 26 }}
            style={{ transformPerspective: 1200, transformStyle: 'preserve-3d' }}
            className="grid h-[92vh] w-[min(96vw,1100px)] grid-rows-[auto,1fr] overflow-hidden rounded-2xl border border-noir-amber/30 bg-[linear-gradient(135deg,#0e1a1f,#06090b)] p-4 shadow-2xl"
          >
            <header className="mb-3 flex items-center justify-between border-b border-noir-amber/20 pb-2">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: [0, 4, -3, 2, 0] }}
                  transition={{ duration: 6, repeat: Infinity }}
                  className="grid h-9 w-9 place-items-center rounded border border-noir-amber/40 font-display text-noir-amber"
                >
                  ◈
                </motion.div>
                <div className="font-display text-2xl tracking-[0.25em] text-noir-amber">
                  ADRIAN'S NOTEBOOK
                </div>
              </div>
              <div className="flex gap-1">
                <TabBtn active={tab === 'casefile'} onClick={() => setTab('casefile')}>Case File</TabBtn>
                <TabBtn active={tab === 'corkboard'} onClick={() => setTab('corkboard')}>Corkboard</TabBtn>
                <TabBtn active={tab === 'people'} onClick={() => setTab('people')}>People</TabBtn>
                <button
                  onClick={() => {
                    SfxBank.play('ui_click');
                    setOpen(false);
                  }}
                  aria-label="Close notebook"
                  className="ml-2 rounded border border-noir-fog px-2 py-1 hover:bg-noir-fog/40"
                >
                  ✕
                </button>
              </div>
            </header>
            <section className="overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="h-full"
                >
                  {tab === 'casefile' && <CaseFileTab />}
                  {tab === 'corkboard' && <CorkboardTab />}
                  {tab === 'people' && <PeopleTab />}
                </motion.div>
              </AnimatePresence>
            </section>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => {
        SfxBank.play('ui_click');
        onClick();
      }}
      className={`rounded px-3 py-1 font-display text-sm tracking-widest transition-colors ${
        active ? 'bg-noir-amber/20 text-noir-amber' : 'text-noir-paper hover:bg-noir-fog/30'
      }`}
    >
      {children}
    </motion.button>
  );
}

function CaseFileTab() {
  const found = useNotebookStore((s) => s.foundClues);
  if (found.length === 0) {
    return <p className="font-handwriting text-xl text-noir-paper/60">No clues yet. The notebook is patient.</p>;
  }
  return (
    <div className="grid gap-3 overflow-auto pr-2 sm:grid-cols-2 md:grid-cols-3">
      {found.map((id, i) => {
        const c = CLUES[id];
        if (!c) return null;
        const tilt = (i % 2 === 0 ? -1 : 1) * 1.4;
        return (
          <motion.div
            key={id}
            initial={{ opacity: 0, y: 10, rotate: tilt }}
            animate={{ opacity: 1, y: 0, rotate: tilt }}
            transition={{ delay: i * 0.04 }}
            whileHover={{ y: -4, rotate: 0, scale: 1.03, boxShadow: '0 12px 32px rgba(0,0,0,0.7), 0 0 0 1px rgba(217,168,108,0.25)' }}
            className="rounded-lg border border-noir-fog bg-gradient-to-br from-noir-bg to-noir-shadow/80 p-3"
            style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(217,168,108,0.05)' }}
          >
            <div className="flex gap-3">
              <div className="grid place-items-center rounded border border-noir-amber/20 bg-noir-bg/60 p-2">
                <ItemIcon id={id} size={48} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-sm tracking-widest text-noir-amber">{c.title}</div>
                <div className="mt-1 font-body text-xs text-noir-paper/70">{c.description}</div>
              </div>
            </div>
            <div className="mt-2 border-t border-noir-fog/40 pt-2 font-handwriting text-base text-noir-paper">
              — {c.adriansNote}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

function PeopleTab() {
  const susp = useNotebookStore((s) => s.suspicionByCharacter);
  return (
    <div className="grid gap-3 overflow-auto pr-2 sm:grid-cols-2">
      {Object.values(CHARACTERS).map((c, i) => (
        <motion.div
          key={c.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
          whileHover={{ x: 4 }}
          className="rounded border border-noir-fog bg-gradient-to-br from-noir-bg to-noir-shadow/60 p-3"
        >
          <div className="flex items-center justify-between">
            <div className="font-display text-sm tracking-widest text-noir-amber">{c.name}</div>
            <SuspicionBar value={susp[c.id] ?? 0} />
          </div>
          <div className="font-body text-xs text-noir-paper/70">{c.role}</div>
          <div className="mt-1 font-body text-xs text-noir-paper/80">{c.bio}</div>
        </motion.div>
      ))}
    </div>
  );
}

function SuspicionBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2" aria-label={`Suspicion ${value}`}>
      <div className="h-2 w-20 overflow-hidden rounded bg-noir-fog/40">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          transition={{ type: 'spring', stiffness: 80, damping: 20 }}
          className="h-full bg-noir-blood"
        />
      </div>
      <span className="font-display text-xs text-noir-paper/70">{value}</span>
    </div>
  );
}
