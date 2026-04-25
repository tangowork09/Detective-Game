import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EventBus } from '@/core/EventBus';
import { SfxBank } from '@/audio/SfxBank';
import { useGameStore } from '@/state/gameStore';

const ItemViewer = lazy(() => import('@/three/ItemViewer').then((m) => ({ default: m.ItemViewer })));

interface ExamineState {
  title: string;
  body: string;
  iconKey?: string;
  itemId?: string;
}

/**
 * Full-screen examine close-up. The item is rendered in real 3D via three.js
 * — rotates idly, lit with amber key + teal fill. Body text + title sit on
 * a glass-effect card with sweeping spotlight backdrop.
 */
export function ExamineView() {
  const [data, setData] = useState<ExamineState | null>(null);
  const setPaused = useGameStore((s) => s.setPaused);

  useEffect(() => {
    const off = EventBus.on('examine:open', (payload) => {
      setData(payload);
      setPaused(true);
      SfxBank.play('page_turn');
    });
    return () => off();
  }, [setPaused]);

  const close = () => {
    SfxBank.play('ui_click');
    setData(null);
    setPaused(false);
    EventBus.emit('examine:close', {});
  };

  return (
    <AnimatePresence>
      {data && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 backdrop-blur-md p-4"
          onClick={close}
        >
          {/* sweeping spotlight */}
          <motion.div
            className="pointer-events-none absolute inset-0"
            animate={{
              background: [
                'radial-gradient(circle at 30% 40%, rgba(217,168,108,0.22) 0%, transparent 50%)',
                'radial-gradient(circle at 70% 60%, rgba(217,168,108,0.22) 0%, transparent 50%)',
                'radial-gradient(circle at 30% 40%, rgba(217,168,108,0.22) 0%, transparent 50%)',
              ],
            }}
            transition={{ duration: 6, repeat: Infinity }}
          />

          <motion.div
            initial={{ scale: 0.6, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-[min(94vw,820px)] grid-cols-1 gap-4 rounded-2xl border border-noir-amber/30 bg-gradient-to-br from-noir-shadow to-noir-bg p-6 shadow-2xl sm:grid-cols-[300px,1fr]"
            style={{
              boxShadow: '0 30px 80px rgba(0,0,0,0.85), 0 0 0 1px rgba(217,168,108,0.25) inset',
            }}
          >
            {/* 3D viewer */}
            <div
              className="grid place-items-center rounded-xl border border-noir-amber/30 bg-[radial-gradient(circle_at_50%_30%,rgba(217,168,108,0.18)_0%,transparent_60%),linear-gradient(180deg,#0e1418,#06090b)]"
              style={{ aspectRatio: '1', boxShadow: 'inset 0 0 30px rgba(0,0,0,0.7)' }}
            >
              <Suspense fallback={<div className="text-noir-paper/50">Examining…</div>}>
                <ItemViewer id={data.itemId ?? data.iconKey ?? 'letter_clara'} size={280} />
              </Suspense>
            </div>

            {/* text */}
            <div className="grid content-center">
              <motion.h2
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="font-display text-2xl tracking-[0.25em] text-noir-amber"
              >
                {data.title.toUpperCase()}
              </motion.h2>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="mt-3 whitespace-pre-line font-handwriting text-lg leading-snug text-noir-paper"
              >
                {data.body}
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.04, letterSpacing: '0.32em' }}
                whileTap={{ scale: 0.96 }}
                onClick={close}
                className="mt-5 rounded border border-noir-amber px-3 py-2 font-display text-sm tracking-[0.25em] text-noir-amber hover:bg-noir-amber/10"
              >
                CLOSE
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
