import { describe, it, expect, beforeEach } from 'vitest';
import { useNotebookStore } from '@/state/notebookStore';

beforeEach(() => useNotebookStore.getState().reset());

describe('notebookStore', () => {
  it('finds a clue idempotently', () => {
    const s = useNotebookStore.getState();
    expect(s.findClue('letter_clara')).toBe(true);
    expect(s.findClue('letter_clara')).toBe(false);
    expect(useNotebookStore.getState().foundClues.length).toBe(1);
  });

  it('marks correct corkboard edges', () => {
    const s = useNotebookStore.getState();
    s.findClue('letter_clara');
    s.findClue('train_ticket');
    const edge = s.addLink('letter_clara', 'train_ticket');
    expect(edge).not.toBeNull();
    expect(useNotebookStore.getState().links[0]?.correct).toBe(true);
  });

  it('flags wrong edges as incorrect without penalty', () => {
    const s = useNotebookStore.getState();
    s.findClue('letter_clara');
    s.findClue('photo_lighthouse');
    const edge = s.addLink('letter_clara', 'matchbook_cannery');
    expect(edge?.reveal).toBeUndefined();
    const links = useNotebookStore.getState().links;
    expect(links[0]?.correct).toBe(false);
  });

  it('rejects self-links and duplicates', () => {
    const s = useNotebookStore.getState();
    expect(s.addLink('letter_clara', 'letter_clara')).toBeNull();
    s.addLink('letter_clara', 'train_ticket');
    expect(s.addLink('train_ticket', 'letter_clara')).toBeNull();
  });
});
