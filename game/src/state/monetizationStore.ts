import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ChapterId } from '@/core/types';
import { EventBus } from '@/core/EventBus';

const MAX_RESOLVE = 5;
const REGEN_MS = 20 * 60 * 1000; // 20 min/heart
const HINTS_PER_CHAPTER = 3;

export interface MonetizationState {
  resolveCurrent: number;
  resolveLastRegenAt: number; // epoch ms
  cigarettesByChapter: Record<ChapterId, number>;
  cigaretteBonus: number; // ad/purchased pool
  tokens: number;
  leads: number;
  ownsDetectiveEdition: boolean;
  passActive: boolean;
  passExpiresAt: number | null;
  rage: { puzzleId: string | null; failCount: number; firstFailAt: number | null; freeSkipOffered: boolean };
  adWatchToday: { resolve: number; cigarette: number; tokens: number; lastResetAt: number };

  loseResolve: (puzzleId: string) => boolean;
  refillResolveFull: () => void;
  addResolve: (n: number) => void;
  tickRegen: (now?: number) => void;

  ensureChapterHints: (chapter: ChapterId) => void;
  spendCigarette: (chapter: ChapterId) => boolean;
  addCigaretteBonus: (n: number) => void;

  addTokens: (n: number) => void;
  spendTokens: (n: number) => boolean;
  addLeads: (n: number) => void;

  registerPuzzleFailure: (puzzleId: string) => { offerFreeSkip: boolean; offerFreeHint: boolean };
  resetRageFor: (puzzleId: string) => void;

  setDetectiveEdition: (b: boolean) => void;
  setPass: (until: number | null) => void;

  resetAdCountersIfNewDay: (now?: number) => void;
  bumpAdWatch: (which: 'resolve' | 'cigarette' | 'tokens') => void;

  reset: () => void;
}

const initial = (): Pick<
  MonetizationState,
  | 'resolveCurrent'
  | 'resolveLastRegenAt'
  | 'cigarettesByChapter'
  | 'cigaretteBonus'
  | 'tokens'
  | 'leads'
  | 'ownsDetectiveEdition'
  | 'passActive'
  | 'passExpiresAt'
  | 'rage'
  | 'adWatchToday'
> => ({
  resolveCurrent: MAX_RESOLVE,
  resolveLastRegenAt: Date.now(),
  cigarettesByChapter: {} as Record<ChapterId, number>,
  cigaretteBonus: 0,
  tokens: 0,
  leads: 0,
  ownsDetectiveEdition: false,
  passActive: false,
  passExpiresAt: null,
  rage: { puzzleId: null, failCount: 0, firstFailAt: null, freeSkipOffered: false },
  adWatchToday: { resolve: 0, cigarette: 0, tokens: 0, lastResetAt: Date.now() },
});

export const useMonetizationStore = create<MonetizationState>()(
  subscribeWithSelector((set, get) => ({
    ...initial(),

    loseResolve: (puzzleId) => {
      if (get().ownsDetectiveEdition) return false;
      const next = Math.max(0, get().resolveCurrent - 1);
      set({ resolveCurrent: next, resolveLastRegenAt: Date.now() });
      EventBus.emit('resolve:lost', { remaining: next });
      if (next === 0) EventBus.emit('resolve:empty', {});
      return get().resolveCurrent === 0;
      void puzzleId;
    },

    refillResolveFull: () =>
      set({ resolveCurrent: MAX_RESOLVE, resolveLastRegenAt: Date.now() }),

    addResolve: (n) =>
      set((s) => ({
        resolveCurrent: Math.min(MAX_RESOLVE, s.resolveCurrent + n),
        resolveLastRegenAt: Date.now(),
      })),

    tickRegen: (now = Date.now()) => {
      const { resolveCurrent, resolveLastRegenAt, ownsDetectiveEdition, passActive } = get();
      if (ownsDetectiveEdition) {
        if (resolveCurrent !== MAX_RESOLVE) set({ resolveCurrent: MAX_RESOLVE });
        return;
      }
      if (resolveCurrent >= MAX_RESOLVE) {
        set({ resolveLastRegenAt: now });
        return;
      }
      const interval = passActive ? 15 * 60 * 1000 : REGEN_MS;
      const elapsed = now - resolveLastRegenAt;
      if (elapsed < interval) return;
      const ticks = Math.floor(elapsed / interval);
      const remainder = elapsed - ticks * interval;
      set({
        resolveCurrent: Math.min(MAX_RESOLVE, resolveCurrent + ticks),
        resolveLastRegenAt: now - remainder,
      });
    },

    ensureChapterHints: (chapter) =>
      set((s) =>
        s.cigarettesByChapter[chapter] !== undefined
          ? s
          : {
              cigarettesByChapter: {
                ...s.cigarettesByChapter,
                [chapter]: HINTS_PER_CHAPTER,
              },
            }
      ),

    spendCigarette: (chapter) => {
      if (get().ownsDetectiveEdition) return true;
      const perChapter = get().cigarettesByChapter[chapter] ?? 0;
      const bonus = get().cigaretteBonus;
      if (perChapter > 0) {
        set((s) => ({
          cigarettesByChapter: {
            ...s.cigarettesByChapter,
            [chapter]: (s.cigarettesByChapter[chapter] ?? 0) - 1,
          },
        }));
        return true;
      }
      if (bonus > 0) {
        set((s) => ({ cigaretteBonus: s.cigaretteBonus - 1 }));
        return true;
      }
      return false;
    },

    addCigaretteBonus: (n) => set((s) => ({ cigaretteBonus: s.cigaretteBonus + n })),

    addTokens: (n) => set((s) => ({ tokens: s.tokens + n })),
    spendTokens: (n) => {
      if (get().tokens < n) return false;
      set((s) => ({ tokens: s.tokens - n }));
      return true;
    },
    addLeads: (n) => set((s) => ({ leads: s.leads + n })),

    registerPuzzleFailure: (puzzleId) => {
      const cur = get().rage;
      const now = Date.now();
      const isSame = cur.puzzleId === puzzleId;
      const failCount = isSame ? cur.failCount + 1 : 1;
      const firstFailAt = isSame ? cur.firstFailAt ?? now : now;
      const safetyTrigger = failCount >= 5;
      EventBus.emit('puzzle:failed', { puzzleId, attempts: failCount });
      set({ rage: { puzzleId, failCount, firstFailAt, freeSkipOffered: cur.freeSkipOffered || safetyTrigger } });
      return {
        offerFreeSkip: safetyTrigger && !cur.freeSkipOffered,
        offerFreeHint: failCount >= 3,
      };
    },

    resetRageFor: (puzzleId) => {
      if (get().rage.puzzleId === puzzleId) {
        set({ rage: { puzzleId: null, failCount: 0, firstFailAt: null, freeSkipOffered: false } });
      }
    },

    setDetectiveEdition: (b) => set({ ownsDetectiveEdition: b }),
    setPass: (until) => set({ passActive: !!until, passExpiresAt: until }),

    resetAdCountersIfNewDay: (now = Date.now()) => {
      const last = get().adWatchToday.lastResetAt;
      const oneDay = 24 * 60 * 60 * 1000;
      if (now - last >= oneDay) {
        set({ adWatchToday: { resolve: 0, cigarette: 0, tokens: 0, lastResetAt: now } });
      }
    },

    bumpAdWatch: (which) =>
      set((s) => ({
        adWatchToday: { ...s.adWatchToday, [which]: s.adWatchToday[which] + 1 },
      })),

    reset: () => set({ ...initial() }),
  }))
);

export const RESOLVE_MAX = MAX_RESOLVE;
export const RESOLVE_REGEN_MS = REGEN_MS;
export const HINTS_PER_CHAPTER_DEFAULT = HINTS_PER_CHAPTER;
