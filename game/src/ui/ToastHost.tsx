import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EventBus } from '@/core/EventBus';

interface Toast {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warn';
}

export function ToastHost() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let n = 0;
    const off = EventBus.on('toast', ({ message, tone }) => {
      const id = ++n;
      setToasts((cur) => [...cur, { id, message, tone: tone ?? 'info' }]);
      window.setTimeout(() => setToasts((cur) => cur.filter((t) => t.id !== id)), 3500);
    });
    return () => off();
  }, []);

  return (
    <div className="pointer-events-none fixed left-1/2 top-4 z-[60] flex w-[min(96vw,520px)] -translate-x-1/2 flex-col items-center gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            role="status"
            className={`pointer-events-auto rounded-lg border px-4 py-2 font-body text-sm shadow-2xl backdrop-blur ${
              t.tone === 'success'
                ? 'border-noir-amber bg-noir-amber/10 text-noir-amber'
                : t.tone === 'warn'
                  ? 'border-noir-blood bg-noir-blood/10 text-noir-blood'
                  : 'border-noir-fog bg-noir-shadow/85 text-noir-paper'
            }`}
            style={
              t.tone === 'success'
                ? { boxShadow: '0 6px 30px rgba(217,168,108,0.25)' }
                : t.tone === 'warn'
                  ? { boxShadow: '0 6px 30px rgba(184,65,58,0.25)' }
                  : undefined
            }
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
