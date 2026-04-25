import { describe, it, expect, beforeEach } from 'vitest';
import { useMonetizationStore, RESOLVE_MAX, RESOLVE_REGEN_MS } from '@/state/monetizationStore';

beforeEach(() => useMonetizationStore.getState().reset());

describe('monetizationStore — Resolve', () => {
  it('starts at max', () => {
    expect(useMonetizationStore.getState().resolveCurrent).toBe(RESOLVE_MAX);
  });

  it('loses one on puzzle failure when not unlimited', () => {
    useMonetizationStore.getState().loseResolve('p1');
    expect(useMonetizationStore.getState().resolveCurrent).toBe(RESOLVE_MAX - 1);
  });

  it('detective edition is invulnerable', () => {
    useMonetizationStore.getState().setDetectiveEdition(true);
    useMonetizationStore.getState().loseResolve('p1');
    expect(useMonetizationStore.getState().resolveCurrent).toBe(RESOLVE_MAX);
  });

  it('regenerates after the interval elapses', () => {
    const s = useMonetizationStore.getState();
    s.loseResolve('p1');
    s.loseResolve('p1');
    const before = useMonetizationStore.getState().resolveCurrent;
    s.tickRegen(Date.now() + RESOLVE_REGEN_MS + 100);
    const after = useMonetizationStore.getState().resolveCurrent;
    expect(after).toBeGreaterThan(before);
  });
});

describe('monetizationStore — Rage net', () => {
  it('offers free hint after 3 fails', () => {
    const s = useMonetizationStore.getState();
    expect(s.registerPuzzleFailure('px').offerFreeHint).toBe(false);
    expect(s.registerPuzzleFailure('px').offerFreeHint).toBe(false);
    expect(s.registerPuzzleFailure('px').offerFreeHint).toBe(true);
  });

  it('offers free skip after 5 fails — once', () => {
    const s = useMonetizationStore.getState();
    let res = { offerFreeSkip: false, offerFreeHint: false };
    for (let i = 0; i < 5; i++) res = s.registerPuzzleFailure('px');
    expect(res.offerFreeSkip).toBe(true);
    res = s.registerPuzzleFailure('px');
    expect(res.offerFreeSkip).toBe(false);
  });

  it('resets rage on solve', () => {
    const s = useMonetizationStore.getState();
    s.registerPuzzleFailure('px');
    s.resetRageFor('px');
    expect(useMonetizationStore.getState().rage.failCount).toBe(0);
  });
});

describe('monetizationStore — Hints + Tokens', () => {
  it('spends per-chapter cigarettes first, then bonus', () => {
    const s = useMonetizationStore.getState();
    s.ensureChapterHints('ch0_apartment');
    s.addCigaretteBonus(2);
    for (let i = 0; i < 5; i++) s.spendCigarette('ch0_apartment');
    const state = useMonetizationStore.getState();
    expect(state.cigarettesByChapter['ch0_apartment']).toBe(0);
    expect(state.cigaretteBonus).toBe(0);
    expect(s.spendCigarette('ch0_apartment')).toBe(false);
  });

  it('spendTokens fails when insufficient', () => {
    const s = useMonetizationStore.getState();
    expect(s.spendTokens(100)).toBe(false);
    s.addTokens(100);
    expect(s.spendTokens(100)).toBe(true);
    expect(useMonetizationStore.getState().tokens).toBe(0);
  });
});
