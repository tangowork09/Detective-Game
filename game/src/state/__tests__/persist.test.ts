import { describe, it, expect, beforeEach } from 'vitest';
import { snapshot, persistNow, hydratePersistedState, clearSave } from '@/state/persist';
import { useNotebookStore } from '@/state/notebookStore';
import { useInventoryStore } from '@/state/inventoryStore';
import { useGameStore } from '@/state/gameStore';

beforeEach(() => {
  clearSave();
  useNotebookStore.getState().reset();
  useInventoryStore.getState().reset();
  useGameStore.getState().resetGame();
});

describe('persist', () => {
  it('snapshots and rehydrates state', () => {
    useNotebookStore.getState().findClue('letter_clara');
    useInventoryStore.getState().add('matchbook_cannery');
    useGameStore.getState().setChapter('ch1_inn');
    persistNow();
    const before = snapshot();
    useNotebookStore.getState().reset();
    useInventoryStore.getState().reset();
    useGameStore.getState().resetGame();
    hydratePersistedState();
    const after = snapshot();
    expect(after.notebook.foundClues).toEqual(before.notebook.foundClues);
    expect(after.inventory.items).toEqual(before.inventory.items);
    expect(after.game.chapterId).toBe('ch1_inn');
  });
});
