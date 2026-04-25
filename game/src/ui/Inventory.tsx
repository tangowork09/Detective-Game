import { useState } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { useInventoryStore } from '@/state/inventoryStore';
import { ITEMS } from '@/data/items';
import { EventBus } from '@/core/EventBus';
import { SfxBank } from '@/audio/SfxBank';
import { ItemIcon } from '@/icons/ItemIcon';

export function Inventory() {
  const items = useInventoryStore((s) => s.items);
  const selected = useInventoryStore((s) => s.selectedItemId);
  const select = useInventoryStore((s) => s.select);
  const combine = useInventoryStore((s) => s.combine);
  const [open, setOpen] = useState(false);

  const handleClick = (id: string) => {
    if (selected && selected !== id) {
      const recipe = combine(selected, id);
      if (recipe) {
        SfxBank.play('item_combine');
        EventBus.emit('toast', { message: 'Combined.', tone: 'success' });
        select(null);
        return;
      }
      SfxBank.play('corkboard_wrong');
      select(null);
      EventBus.emit('toast', { message: "Doesn't fit.", tone: 'info' });
      return;
    }
    SfxBank.play('ui_click');
    select(selected === id ? null : id);
  };

  if (items.length === 0) return null;

  return (
    <div className="pointer-events-auto fixed bottom-0 left-0 z-30 m-2 sm:m-4">
      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => {
          SfxBank.play('ui_click');
          setOpen((o) => !o);
        }}
        className="rounded-lg border border-noir-fog bg-gradient-to-br from-noir-shadow/90 to-noir-bg/90 px-3 py-2 font-display text-xs tracking-widest backdrop-blur hover:border-noir-amber"
        aria-expanded={open}
      >
        🎒 SATCHEL ({items.length})
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="mt-2 grid max-h-[40vh] grid-cols-3 gap-2 overflow-auto rounded-lg border border-noir-fog bg-noir-shadow/95 p-2 shadow-2xl backdrop-blur sm:grid-cols-4 md:grid-cols-6"
          >
            <LayoutGroup>
              {items.map((id) => {
                const it = ITEMS[id];
                if (!it) return null;
                const isSelected = selected === id;
                return (
                  <motion.button
                    key={id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    whileHover={{ y: -3, scale: 1.08, rotate: -2 }}
                    whileTap={{ scale: 0.92 }}
                    onClick={() => handleClick(id)}
                    title={`${it.name} — ${it.description}`}
                    aria-pressed={isSelected}
                    className={`relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-lg border p-1 transition-colors ${
                      isSelected
                        ? 'border-noir-amber bg-noir-amber/15'
                        : 'border-noir-fog bg-gradient-to-br from-noir-bg/80 to-noir-shadow/60 hover:border-noir-amber'
                    }`}
                    style={
                      isSelected
                        ? { boxShadow: '0 0 22px rgba(217,168,108,0.55), inset 0 0 18px rgba(217,168,108,0.12)' }
                        : { boxShadow: 'inset 0 0 16px rgba(0,0,0,0.5)' }
                    }
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="selectedRing"
                        className="absolute inset-0 rounded-lg border-2 border-noir-amber"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <ItemIcon id={id} size={40} />
                    <span className="relative font-body text-[9px] leading-none text-noir-paper/80">
                      {it.name.length > 12 ? `${it.name.slice(0, 11)}…` : it.name}
                    </span>
                  </motion.button>
                );
              })}
            </LayoutGroup>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
