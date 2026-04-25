import { useEffect, useState } from 'react';
import { useGameStore } from '@/state/gameStore';
import { useMonetizationStore } from '@/state/monetizationStore';
import { services } from '@/core/services';
import type { IapProduct } from '@/monetization/IIapProvider';
import { EventBus } from '@/core/EventBus';

export function StoreModal() {
  const open = useGameStore((s) => s.storeOpen);
  const setOpen = useGameStore((s) => s.setStoreOpen);
  const ownsDE = useMonetizationStore((s) => s.ownsDetectiveEdition);
  const setDE = useMonetizationStore((s) => s.setDetectiveEdition);
  const setPass = useMonetizationStore((s) => s.setPass);
  const addTokens = useMonetizationStore((s) => s.addTokens);
  const tokens = useMonetizationStore((s) => s.tokens);
  const [products, setProducts] = useState<IapProduct[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    services.iap.catalog().then(setProducts);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    services.iap.ownedNonConsumables().then((owned) => {
      if (owned.includes('detective_edition')) setDE(true);
    });
  }, [open, setDE]);

  if (!open) return null;

  const buy = async (p: IapProduct) => {
    setBusy(p.id);
    try {
      const result = await services.iap.purchase(p.id);
      if (!result.success) {
        EventBus.emit('toast', { message: `Purchase failed: ${result.reason ?? ''}`, tone: 'warn' });
        return;
      }
      if (p.kind === 'consumable' && p.tokens) {
        addTokens(p.tokens + (p.bonus ?? 0));
        EventBus.emit('toast', { message: `+${p.tokens + (p.bonus ?? 0)} tokens`, tone: 'success' });
      } else if (p.id === 'detective_edition') {
        setDE(true);
        EventBus.emit('toast', { message: "Detective's Edition unlocked. Walls down.", tone: 'success' });
      } else if (p.id === 'casefile_pass') {
        const month = Date.now() + 30 * 24 * 60 * 60 * 1000;
        setPass(month);
        EventBus.emit('toast', { message: 'Casefile Pass active for 30 days.', tone: 'success' });
      }
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-2 sm:p-4">
      <div className="grid h-[92vh] w-[min(96vw,820px)] grid-rows-[auto,1fr] rounded-xl border border-noir-fog bg-noir-shadow/95 p-4">
        <header className="mb-3 flex items-center justify-between">
          <div>
            <div className="font-display text-2xl tracking-widest text-noir-amber">CASEFILE STORE</div>
            <div className="font-body text-xs text-noir-paper/70">Tokens: {tokens}</div>
          </div>
          <button onClick={() => setOpen(false)} className="rounded border border-noir-fog px-2 py-1">✕</button>
        </header>
        <section className="grid grid-cols-1 gap-3 overflow-auto pr-2 sm:grid-cols-2">
          {products.map((p) => (
            <article key={p.id} className="rounded border border-noir-fog bg-noir-bg/60 p-3">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display tracking-widest text-noir-amber">{p.title}</h3>
                <span className="font-body text-sm text-noir-paper">{p.price}</span>
              </div>
              <p className="mt-1 font-body text-xs text-noir-paper/70">{p.description}</p>
              {p.tokens && (
                <p className="mt-1 font-body text-sm text-noir-paper">
                  ◈ {p.tokens.toLocaleString()}{p.bonus ? ` +${p.bonus} bonus` : ''}
                </p>
              )}
              <button
                onClick={() => buy(p)}
                disabled={busy !== null || (p.id === 'detective_edition' && ownsDE)}
                className="mt-3 w-full rounded border border-noir-amber px-3 py-2 font-display text-sm tracking-widest text-noir-amber hover:bg-noir-amber/10 disabled:opacity-50"
              >
                {p.id === 'detective_edition' && ownsDE ? 'OWNED' : busy === p.id ? '…' : 'PURCHASE (mock)'}
              </button>
            </article>
          ))}
        </section>
        <p className="mt-2 font-body text-[10px] text-noir-paper/50">
          Mock provider — no real charges. Replace MockIapProvider with Stripe/Play/AppStore impl in IIapProvider.ts.
        </p>
      </div>
    </div>
  );
}
