/**
 * Centralized save persistence. Each store exposes its own slice; this module
 * just wires hydrate/write through the SaveAdapter on a debounce. Keeps stores
 * unaware of serialization.
 */
import { services } from '@/core/services';
import { useGameStore, type GameState } from './gameStore';
import { useInventoryStore, type InventoryState } from './inventoryStore';
import { useNotebookStore, type NotebookState } from './notebookStore';
import { useMonetizationStore, type MonetizationState } from './monetizationStore';
import { useSettingsStore, type SettingsState } from './settingsStore';

const SAVE_VERSION = 1;
const KEY = 'savegame';

interface PersistedShape {
  v: number;
  game: Pick<GameState, 'chapterId' | 'sceneId' | 'introWatched' | 'ending' | 'chaptersCompleted' | 'trustReed'>;
  inventory: Pick<InventoryState, 'items'>;
  notebook: Pick<NotebookState, 'foundClues' | 'links' | 'suspicionByCharacter' | 'activeTab'>;
  monetization: Pick<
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
    | 'adWatchToday'
  >;
  settings: Pick<
    SettingsState,
    | 'difficulty'
    | 'accessibilityMode'
    | 'colorblind'
    | 'reducedMotion'
    | 'subtitles'
    | 'textScale'
    | 'masterVolume'
    | 'musicVolume'
    | 'sfxVolume'
    | 'voiceoverEnabled'
    | 'voiceoverVolume'
    | 'voiceoverRate'
  >;
}

let writeTimer: number | null = null;

export function snapshot(): PersistedShape {
  const g = useGameStore.getState();
  const i = useInventoryStore.getState();
  const n = useNotebookStore.getState();
  const m = useMonetizationStore.getState();
  const s = useSettingsStore.getState();
  return {
    v: SAVE_VERSION,
    game: {
      chapterId: g.chapterId,
      sceneId: g.sceneId,
      introWatched: g.introWatched,
      ending: g.ending,
      chaptersCompleted: g.chaptersCompleted,
      trustReed: g.trustReed,
    },
    inventory: { items: i.items },
    notebook: {
      foundClues: n.foundClues,
      links: n.links,
      suspicionByCharacter: n.suspicionByCharacter,
      activeTab: n.activeTab,
    },
    monetization: {
      resolveCurrent: m.resolveCurrent,
      resolveLastRegenAt: m.resolveLastRegenAt,
      cigarettesByChapter: m.cigarettesByChapter,
      cigaretteBonus: m.cigaretteBonus,
      tokens: m.tokens,
      leads: m.leads,
      ownsDetectiveEdition: m.ownsDetectiveEdition,
      passActive: m.passActive,
      passExpiresAt: m.passExpiresAt,
      adWatchToday: m.adWatchToday,
    },
    settings: {
      difficulty: s.difficulty,
      accessibilityMode: s.accessibilityMode,
      colorblind: s.colorblind,
      reducedMotion: s.reducedMotion,
      subtitles: s.subtitles,
      textScale: s.textScale,
      masterVolume: s.masterVolume,
      musicVolume: s.musicVolume,
      sfxVolume: s.sfxVolume,
      voiceoverEnabled: s.voiceoverEnabled,
      voiceoverVolume: s.voiceoverVolume,
      voiceoverRate: s.voiceoverRate,
    },
  };
}

export function persistNow(): void {
  services.save.write(KEY, snapshot());
}

function schedulePersist(): void {
  if (typeof window === 'undefined') return;
  if (writeTimer !== null) window.clearTimeout(writeTimer);
  writeTimer = window.setTimeout(persistNow, 250);
}

export function hydratePersistedState(): void {
  const data = services.save.read<PersistedShape>(KEY);
  if (!data || data.v !== SAVE_VERSION) {
    subscribeAll();
    return;
  }
  useGameStore.setState({ ...data.game });
  useInventoryStore.setState({ items: data.inventory.items });
  useNotebookStore.setState({ ...data.notebook });
  useMonetizationStore.setState({ ...data.monetization });
  useSettingsStore.setState({ ...data.settings });
  subscribeAll();
}

function subscribeAll(): void {
  if (typeof window === 'undefined') return;
  useGameStore.subscribe(schedulePersist);
  useInventoryStore.subscribe(schedulePersist);
  useNotebookStore.subscribe(schedulePersist);
  useMonetizationStore.subscribe(schedulePersist);
  useSettingsStore.subscribe(schedulePersist);
}

export function clearSave(): void {
  services.save.remove(KEY);
}
