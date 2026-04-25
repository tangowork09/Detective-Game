import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/state/gameStore';
import { CHAPTERS } from '@/data/chapters';

/**
 * Cinematic title card. Fires every time the chapter changes (after intro).
 * Three-line letter-spaced reveal, fades in 1.2s, hangs 1.6s, fades out.
 */
export function ChapterTitleCard() {
  const chapterId = useGameStore((s) => s.chapterId);
  const sceneId = useGameStore((s) => s.sceneId);
  const [show, setShow] = useState(false);
  const [data, setData] = useState<{ title: string; subtitle: string } | null>(null);

  useEffect(() => {
    if (sceneId === 'main_menu') return;
    const c = CHAPTERS[chapterId];
    if (!c) return;
    setData({ title: c.title, subtitle: c.subtitle });
    setShow(true);
    const t = window.setTimeout(() => setShow(false), 3200);
    return () => window.clearTimeout(t);
  }, [chapterId, sceneId]);

  return (
    <AnimatePresence>
      {show && data && (
        <motion.div
          key={chapterId}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none fixed inset-0 z-[55] grid place-items-center"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.85) 70%, #000 100%)',
          }}
        >
          {/* film bars */}
          <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.4 }} className="absolute left-0 right-0 top-0 h-16 origin-top bg-black" />
          <motion.div initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.4 }} className="absolute bottom-0 left-0 right-0 h-16 origin-bottom bg-black" />

          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 0.5, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="font-handwriting text-noir-paper/60"
            >
              Hollow Bay, 1987
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, letterSpacing: '0.05em' }}
              animate={{ opacity: 1, letterSpacing: '0.3em' }}
              transition={{ delay: 0.5, duration: 1.4 }}
              className="font-display text-5xl text-noir-amber sm:text-6xl"
              style={{ textShadow: '0 0 30px rgba(217,168,108,0.45), 0 0 60px rgba(217,168,108,0.2)' }}
            >
              {data.title.toUpperCase()}
            </motion.h1>
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="mx-auto my-3 h-px w-40 bg-noir-amber/60"
            />
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.4, duration: 0.8 }}
              className="font-handwriting text-2xl text-noir-paper/85"
            >
              {data.subtitle}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
