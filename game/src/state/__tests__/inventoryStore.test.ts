import { describe, it, expect, beforeEach } from 'vitest';
import { useInventoryStore } from '@/state/inventoryStore';

beforeEach(() => useInventoryStore.getState().reset());

describe('inventoryStore', () => {
  it('adds an item only once', () => {
    const s = useInventoryStore.getState();
    expect(s.add('letter_clara')).toBe(true);
    expect(s.add('letter_clara')).toBe(false);
    expect(useInventoryStore.getState().items.length).toBe(1);
  });

  it('rejects unknown items', () => {
    expect(useInventoryStore.getState().add('not_real')).toBe(false);
  });

  it('combines torn photo halves into reassembled photo', () => {
    const s = useInventoryStore.getState();
    s.add('torn_photo_a');
    s.add('torn_photo_b');
    const r = s.combine('torn_photo_a', 'torn_photo_b');
    expect(r?.output).toBe('reassembled_photo');
    const items = useInventoryStore.getState().items;
    expect(items).toContain('reassembled_photo');
    expect(items).not.toContain('torn_photo_a');
    expect(items).not.toContain('torn_photo_b');
  });

  it('returns null for invalid combine', () => {
    const s = useInventoryStore.getState();
    s.add('letter_clara');
    s.add('matchbook_cannery');
    expect(s.combine('letter_clara', 'matchbook_cannery')).toBeNull();
  });
});
