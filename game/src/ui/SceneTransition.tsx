import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/state/gameStore';

/**
 * Fog wipe between scenes. When the scene id changes (and isn't the menu),
 * a teal-amber sweep fills the screen for ~0.7s, hiding the Phaser scene
 * swap. Pure cosmetic; pointer-events none.
 */
export function SceneTransition() {
  const sceneId = useGameStore((s) => s.sceneId);
  const prevRef = useRef(sceneId);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (prevRef.current !== sceneId && prevRef.current !== 'main_menu' && sceneId !== 'main_menu') {
      setActive(true);
      const t = window.setTimeout(() => setActive(false), 800);
      prevRef.current = sceneId;
      return () => window.clearTimeout(t);
    }
    prevRef.current = sceneId;
    return undefined;
  }, [sceneId]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="trans"
          initial={{ x: '-100%' }}
          animate={{ x: '0%' }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="pointer-events-none fixed inset-0 z-[58]"
          style={{
            background:
              'linear-gradient(105deg, transparent 0%, rgba(94,138,144,0.55) 40%, rgba(217,168,108,0.55) 60%, transparent 100%), linear-gradient(180deg, rgba(0,0,0,0.85), rgba(0,0,0,0.95))',
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 0.7 }}
            className="absolute inset-0"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.6' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/></svg>\")",
              mixBlendMode: 'overlay',
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
