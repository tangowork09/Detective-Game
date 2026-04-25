import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ChapterId, EndingId } from '@/core/types';

export interface GameState {
  chapterId: ChapterId;
  sceneId: string;
  introWatched: boolean;
  ending: EndingId | null;
  isPaused: boolean;
  notebookOpen: boolean;
  storeOpen: boolean;
  chaptersCompleted: ChapterId[];
  trustReed: number; // 0-100, drives Ch7 ally branch
  setChapter: (id: ChapterId) => void;
  setScene: (id: string) => void;
  setIntroWatched: (b: boolean) => void;
  togglePause: () => void;
  setPaused: (b: boolean) => void;
  toggleNotebook: () => void;
  setNotebookOpen: (b: boolean) => void;
  setStoreOpen: (b: boolean) => void;
  completeChapter: (id: ChapterId) => void;
  bumpTrustReed: (delta: number) => void;
  setEnding: (e: EndingId) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set) => ({
    chapterId: 'ch0_apartment',
    sceneId: 'main_menu',
    introWatched: false,
    ending: null,
    isPaused: false,
    notebookOpen: false,
    storeOpen: false,
    chaptersCompleted: [],
    trustReed: 30,
    setChapter: (id) => set({ chapterId: id }),
    setScene: (id) => set({ sceneId: id }),
    setIntroWatched: (b) => set({ introWatched: b }),
    togglePause: () => set((s) => ({ isPaused: !s.isPaused })),
    setPaused: (b) => set({ isPaused: b }),
    toggleNotebook: () => set((s) => ({ notebookOpen: !s.notebookOpen })),
    setNotebookOpen: (b) => set({ notebookOpen: b }),
    setStoreOpen: (b) => set({ storeOpen: b }),
    completeChapter: (id) =>
      set((s) => ({
        chaptersCompleted: s.chaptersCompleted.includes(id)
          ? s.chaptersCompleted
          : [...s.chaptersCompleted, id],
      })),
    bumpTrustReed: (delta) =>
      set((s) => ({ trustReed: clamp(s.trustReed + delta, 0, 100) })),
    setEnding: (e) => set({ ending: e }),
    resetGame: () =>
      set({
        chapterId: 'ch0_apartment',
        sceneId: 'main_menu',
        introWatched: false,
        ending: null,
        isPaused: false,
        notebookOpen: false,
        storeOpen: false,
        chaptersCompleted: [],
        trustReed: 30,
      }),
  }))
);

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}
