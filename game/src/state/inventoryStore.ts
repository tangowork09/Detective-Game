import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ItemId, CombineRecipe } from '@/core/types';
import { COMBINE_RECIPES, ITEMS } from '@/data/items';
import { EventBus } from '@/core/EventBus';

export interface InventoryState {
  items: ItemId[];
  selectedItemId: ItemId | null;
  add: (id: ItemId) => boolean;
  remove: (id: ItemId) => void;
  has: (id: ItemId) => boolean;
  select: (id: ItemId | null) => void;
  combine: (a: ItemId, b: ItemId) => CombineRecipe | null;
  reset: () => void;
}

export const useInventoryStore = create<InventoryState>()(
  subscribeWithSelector((set, get) => ({
    items: [],
    selectedItemId: null,
    add: (id) => {
      if (!ITEMS[id]) return false;
      if (get().items.includes(id)) return false;
      set((s) => ({ items: [...s.items, id] }));
      EventBus.emit('item:added', { itemId: id });
      return true;
    },
    remove: (id) =>
      set((s) => ({
        items: s.items.filter((i) => i !== id),
        selectedItemId: s.selectedItemId === id ? null : s.selectedItemId,
      })),
    has: (id) => get().items.includes(id),
    select: (id) => set({ selectedItemId: id }),
    combine: (a, b) => {
      const recipe = COMBINE_RECIPES.find(
        (r) =>
          (r.inputs[0] === a && r.inputs[1] === b) ||
          (r.inputs[0] === b && r.inputs[1] === a)
      );
      if (!recipe) return null;
      set((s) => ({
        items: [
          ...s.items.filter((i) => i !== a && i !== b),
          recipe.output,
        ],
        selectedItemId: null,
      }));
      EventBus.emit('item:added', { itemId: recipe.output });
      return recipe;
    },
    reset: () => set({ items: [], selectedItemId: null }),
  }))
);
