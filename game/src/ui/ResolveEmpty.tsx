import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EventBus } from '@/core/EventBus';
import { useMonetizationStore, RESOLVE_REGEN_MS } from '@/state/monetizationStore';
import { services } from '@/core/services';
import { useGameStore } from '@/state/gameStore';
import { SfxBank } from '@/audio/SfxBank';

const FULL_REFILL_GEMS = 50;

export function ResolveEmpty() {
  const [open, setOpen] = useState(false);
  const tickRegen = useMonetizationStore((s) => s.tickRegen);
  const refillFull = useMonetizationStore((s) => s.refillResolveFull);
  const addResolve = useMonetizationStore((s) => s.addResolve);
  const spendTokens = useMonetizationStore((s) => s.spendTokens);
  const ownsDE = useMonetizationStore((s) => s.ownsDetectiveEdition);
  const ad = useMonetizationStore((s) => s.adWatchToday);
  const bumpAd = useMonetizationStore((s) => s.bumpAdWatch);
  const lastRegen = useMonetizationStore((s) => s.resolveLastRegenAt);
  const setStoreOpen = useGameStore((s) => s.setStoreOpen);

  useEffect(() => {
    const off = EventBus.on('resolve:empty', () => setOpen(true));
    return () => off();
  }, []);

  useEffect(() => {
    if (!open) return;
    SfxBank.play('foghorn');
    const id = window.setInterval(() => tickRegen(), 1000);
    return () => window.clearInterval(id);
  }, [open, tickRegen]);

  if (ownsDE) return null;

  const sec = Math.max(0, Math.floor((RESOLVE_REGEN_MS - (Date.now() - lastRegen)) / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;

  const watchAd = async () => {
    if (ad.resolve >= 3) {
      EventBus.emit('toast', { message: 'Ad limit reached for today.', tone: 'warn' });
      return;
    }
    const ok = await services.ads.showRewarded({ type: 'resolve', amount: 1 });
    if (ok.granted) {
      addResolve(1);
      bumpAd('resolve');
      EventBus.emit('toast', { message: '+1 Resolve', tone: 'success' });
      setOpen(false);
    }
  };

  const buyFull = () => {
    if (spendTokens(FULL_REFILL_GEMS)) {
      refillFull();
      EventBus.emit('toast', { message: 'Resolve refilled.', tone: 'success' });
      setOpen(false);
    } else {
      EventBus.emit('toast', { message: 'Not enough tokens.', tone: 'warn' });
      setStoreOpen(true);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 grid place-items-center bg-black/85 backdrop-blur-sm p-4"
        >
          {/* animated rain streaks */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 30 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: '110vh', opacity: [0, 0.4, 0] }}
                transition={{
                  duration: 1.4 + Math.random() * 1.2,
                  delay: Math.random() * 2,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                className="absolute h-12 w-px bg-noir-paper/30"
                style={{ left: `${Math.random() * 100}%` }}
              />
            ))}
          </div>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative w-[min(94vw,520px)] rounded-2xl border border-noir-amber/30 bg-gradient-to-br from-noir-shadow to-noir-bg p-6 text-center"
            style={{ boxShadow: '0 30px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(217,168,108,0.2) inset' }}
          >
            <motion.div
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              className="mb-3 text-5xl"
            >
              🚬
            </motion.div>
            <div className="font-display text-2xl tracking-[0.2em] text-noir-amber">ADRIAN NEEDS A MOMENT.</div>
            <p className="mt-2 font-handwriting text-xl text-noir-paper/80">
              He leans against the alley wall, lighting a cigarette. The rain falls.
            </p>
            <p className="mt-2 font-body text-sm text-noir-paper/70">
              Next Resolve in {m}:{s.toString().padStart(2, '0')}
            </p>
            <div className="mt-4 grid gap-2">
              <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} onClick={watchAd} className="rounded-lg border border-noir-fog px-3 py-2 hover:border-noir-amber">
                🎬 Light Up — Watch Ad ({ad.resolve}/3 today)
              </motion.button>
              <motion.button whileHover={{ y: -1 }} whileTap={{ scale: 0.97 }} onClick={buyFull} className="rounded-lg border border-noir-fog px-3 py-2 hover:border-noir-amber">
                ☕ Coffee, Fast — {FULL_REFILL_GEMS} tokens (full refill)
              </motion.button>
              <motion.button
                whileHover={{ y: -1, boxShadow: '0 0 30px rgba(217,168,108,0.35)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setOpen(false);
                  setStoreOpen(true);
                }}
                className="rounded-lg border-2 border-noir-amber bg-noir-amber/10 px-3 py-2 text-noir-amber"
              >
                Detective's Edition $9.99 — remove walls forever
              </motion.button>
              <button onClick={() => setOpen(false)} className="font-body text-xs text-noir-paper/60 hover:underline">
                Or step away. He'll be back.
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
