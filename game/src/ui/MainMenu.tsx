import { useGameStore } from '@/state/gameStore';
import { EventBus } from '@/core/EventBus';
import { motion, AnimatePresence } from 'framer-motion';
import { lazy, Suspense, useEffect, useState } from 'react';
import { SfxBank } from '@/audio/SfxBank';

// Three.js menu mounts only after first paint so the title hero hits LCP fast.
const MenuScene = lazy(() => import('@/three/MenuScene').then((m) => ({ default: m.MenuScene })));

export function MainMenu() {
  const sceneId = useGameStore((s) => s.sceneId);
  const setScene = useGameStore((s) => s.setScene);
  const setChapter = useGameStore((s) => s.setChapter);
  const setIntroWatched = useGameStore((s) => s.setIntroWatched);
  const chaptersCompleted = useGameStore((s) => s.chaptersCompleted);
  const [showThree, setShowThree] = useState(false);

  // Defer the three.js canvas until after first paint + idle.
  useEffect(() => {
    if (sceneId !== 'main_menu') return;
    let raf = 0;
    const idle = (cb: () => void) => {
      const ric = (window as unknown as { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
      if (ric) ric(cb);
      else window.setTimeout(cb, 200);
    };
    raf = requestAnimationFrame(() => idle(() => setShowThree(true)));
    return () => cancelAnimationFrame(raf);
  }, [sceneId]);

  if (sceneId !== 'main_menu') return null;

  const start = () => {
    SfxBank.play('lighter_click');
    setIntroWatched(true);
    setChapter('ch0_apartment');
    setScene('ch0_apartment');
    setTimeout(() => EventBus.emit('dialogue:start', { nodeId: 'intro_letter' }), 300);
  };

  const continueGame = () => {
    SfxBank.play('ui_click');
    setScene('ch0_apartment');
  };

  return (
    <AnimatePresence>
      <motion.div
        key="menu"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.8 }}
        className="fixed inset-0 z-30 overflow-hidden"
      >
        {/* Static painted backdrop while three.js spins up — keeps LCP fast. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 70% 40%, rgba(217,168,108,0.15) 0%, transparent 45%), radial-gradient(ellipse at 20% 80%, rgba(94,138,144,0.18) 0%, transparent 55%), linear-gradient(180deg, #060a0c 0%, #0b1418 60%, #050707 100%)',
          }}
        />
        {showThree && (
          <Suspense fallback={null}>
            <MenuScene />
          </Suspense>
        )}

        {/* vignette */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0.95) 100%)' }}
        />

        {/* film grain */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{
            backgroundImage:
              'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'2\'/></filter><rect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/></svg>")',
          }}
          animate={{ x: [0, -8, 5, -3, 0], y: [0, 4, -6, 2, 0] }}
          transition={{ duration: 0.8, repeat: Infinity }}
        />

        <div className="relative z-10 grid h-full place-items-center px-4 text-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 0.6, y: 0 }}
              transition={{ delay: 0.6, duration: 1.2 }}
              className="font-handwriting text-noir-paper/50"
            >
              a noir adventure
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.02em' }}
              animate={{ opacity: 1, letterSpacing: '0.18em' }}
              transition={{ duration: 1.6, ease: 'easeOut' }}
              className="font-display text-6xl leading-[1] text-noir-amber drop-shadow-[0_0_40px_rgba(217,168,108,0.35)] sm:text-7xl md:text-8xl"
              style={{ textShadow: '0 0 30px rgba(217,168,108,0.4), 0 0 60px rgba(217,168,108,0.2)' }}
            >
              <motion.span
                animate={{ opacity: [1, 0.92, 1, 0.96, 1] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="inline-block"
              >
                THE
                <br />
                VANISHING
                <br />
                HOUR
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.75 }}
              transition={{ delay: 1.6, duration: 1.6 }}
              className="mt-3 font-handwriting text-2xl text-noir-paper/70"
            >
              "Some towns are ghosts."
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.0, duration: 0.8 }}
              className="mt-10 grid place-items-center gap-3"
            >
              <MenuButton primary onClick={start}>
                NEW CASE
              </MenuButton>
              {chaptersCompleted.length > 0 && (
                <MenuButton onClick={continueGame}>CONTINUE</MenuButton>
              )}
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 2.6, duration: 1 }}
              className="mt-12 font-body text-[10px] text-noir-paper/40"
            >
              Hollow Bay, 1987. <kbd className="rounded border border-noir-fog px-1">Tab</kbd> for the notebook.
              <kbd className="ml-2 rounded border border-noir-fog px-1">1</kbd>/<kbd className="rounded border border-noir-fog px-1">2</kbd>/<kbd className="rounded border border-noir-fog px-1">3</kbd> for hint tiers.
            </motion.p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

function MenuButton({
  children,
  onClick,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <motion.button
      onClick={onClick}
      onHoverStart={() => SfxBank.play('ui_hover')}
      whileHover={{ scale: 1.04, letterSpacing: '0.32em' }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className={`rounded px-7 py-3 font-display tracking-[0.22em] transition-colors ${
        primary
          ? 'border-2 border-noir-amber bg-noir-amber/10 text-noir-amber hover:bg-noir-amber/20'
          : 'border border-noir-fog text-noir-paper hover:border-noir-amber'
      }`}
      style={primary ? { boxShadow: '0 0 30px rgba(217,168,108,0.18)' } : undefined}
    >
      {children}
    </motion.button>
  );
}
