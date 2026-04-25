import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { CharacterId, ClueId, CorkboardEdge } from '@/core/types';
import { CLUES } from '@/data/clues';
import { CORKBOARD_EDGES } from '@/data/corkboard';
import { CHARACTERS } from '@/data/characters';
import { EventBus } from '@/core/EventBus';

export interface CorkboardLink {
  from: ClueId | CharacterId;
  to: ClueId | CharacterId;
  correct: boolean;
}

export interface NotebookState {
  foundClues: ClueId[];
  links: CorkboardLink[];
  suspicionByCharacter: Record<CharacterId, number>;
  activeTab: 'casefile' | 'corkboard' | 'people';
  findClue: (id: ClueId) => boolean;
  hasClue: (id: ClueId) => boolean;
  addLink: (from: ClueId | CharacterId, to: ClueId | CharacterId) => CorkboardEdge | null;
  bumpSuspicion: (id: CharacterId, delta: number) => void;
  setTab: (t: NotebookState['activeTab']) => void;
  edgesForChapter: (chapterEdges: CorkboardEdge[]) => { correct: number; total: number };
  reset: () => void;
}

const initialSuspicion = (): Record<CharacterId, number> => {
  const out: Record<CharacterId, number> = {};
  for (const c of Object.values(CHARACTERS)) out[c.id] = c.initialSuspicion;
  return out;
};

export const useNotebookStore = create<NotebookState>()(
  subscribeWithSelector((set, get) => ({
    foundClues: [],
    links: [],
    suspicionByCharacter: initialSuspicion(),
    activeTab: 'casefile',
    findClue: (id) => {
      if (!CLUES[id]) return false;
      if (get().foundClues.includes(id)) return false;
      set((s) => ({ foundClues: [...s.foundClues, id] }));
      EventBus.emit('clue:found', { clueId: id });
      return true;
    },
    hasClue: (id) => get().foundClues.includes(id),
    addLink: (from, to) => {
      if (from === to) return null;
      const exists = get().links.some(
        (l) => (l.from === from && l.to === to) || (l.from === to && l.to === from)
      );
      if (exists) return null;
      const edge = CORKBOARD_EDGES.find(
        (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from)
      );
      const link: CorkboardLink = { from, to, correct: !!edge };
      set((s) => ({ links: [...s.links, link] }));
      if (edge) {
        EventBus.emit('corkboard:linked', { from: String(from), to: String(to) });
        if (edge.unlocks?.clue) {
          set((s) =>
            s.foundClues.includes(edge.unlocks!.clue!)
              ? s
              : { foundClues: [...s.foundClues, edge.unlocks!.clue!] }
          );
        }
      }
      return edge ?? null;
    },
    bumpSuspicion: (id, delta) =>
      set((s) => ({
        suspicionByCharacter: {
          ...s.suspicionByCharacter,
          [id]: clamp((s.suspicionByCharacter[id] ?? 0) + delta, 0, 100),
        },
      })),
    setTab: (t) => set({ activeTab: t }),
    edgesForChapter: (chapterEdges) => {
      const links = get().links;
      const correct = chapterEdges.filter((e) =>
        links.some(
          (l) =>
            l.correct &&
            ((l.from === e.from && l.to === e.to) || (l.from === e.to && l.to === e.from))
        )
      ).length;
      return { correct, total: chapterEdges.length };
    },
    reset: () =>
      set({
        foundClues: [],
        links: [],
        suspicionByCharacter: initialSuspicion(),
        activeTab: 'casefile',
      }),
  }))
);

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
