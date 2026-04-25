/**
 * Tiny typed pub/sub. Phaser scenes and React UI share this — no Phaser→React
 * coupling. Single Responsibility: dispatch events, nothing else.
 */
export type EventMap = {
  'scene:enter': { sceneId: string };
  'scene:exit': { sceneId: string };
  'puzzle:open': { puzzleId: string; chapterId: string };
  'puzzle:solved': { puzzleId: string };
  'puzzle:failed': { puzzleId: string; attempts: number };
  'clue:found': { clueId: string };
  'item:added': { itemId: string };
  'item:used': { itemId: string; targetId: string };
  'corkboard:linked': { from: string; to: string };
  'dialogue:start': { nodeId: string };
  'dialogue:end': { nodeId: string };
  'hint:requested': { level: 1 | 2 | 3 };
  'resolve:lost': { remaining: number };
  'resolve:empty': Record<string, never>;
  'chapter:complete': { chapterId: string };
  'save:requested': Record<string, never>;
  'toast': { message: string; tone?: 'info' | 'success' | 'warn' };
  'examine:open': { title: string; body: string; clueId?: string; itemId?: string; iconKey?: string };
  'examine:close': Record<string, never>;
};

type Listener<K extends keyof EventMap> = (payload: EventMap[K]) => void;

class EventBusImpl {
  private listeners = new Map<keyof EventMap, Set<Listener<keyof EventMap>>>();

  on<K extends keyof EventMap>(event: K, fn: Listener<K>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(fn as Listener<keyof EventMap>);
    return () => set!.delete(fn as Listener<keyof EventMap>);
  }

  emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const fn of set) {
      try {
        (fn as Listener<K>)(payload);
      } catch (err) {
        console.error(`[EventBus] handler for ${String(event)} threw`, err);
      }
    }
  }

  clear(): void {
    this.listeners.clear();
  }
}

export const EventBus = new EventBusImpl();
