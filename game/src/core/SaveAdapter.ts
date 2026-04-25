/**
 * Save abstraction. ISaveAdapter is the port; LocalStorageSaveAdapter is the
 * adapter. Swap to a backend by implementing the same interface — no consumers
 * change. Dependency Inversion in action.
 */
export interface ISaveAdapter {
  read<T>(key: string): T | null;
  write<T>(key: string, value: T): void;
  remove(key: string): void;
  keys(): string[];
}

export class LocalStorageSaveAdapter implements ISaveAdapter {
  constructor(private readonly prefix = 'tvh:') {}

  read<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(this.prefix + key);
      if (raw === null) return null;
      return JSON.parse(raw) as T;
    } catch (err) {
      console.warn(`[Save] read ${key} failed`, err);
      return null;
    }
  }

  write<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (err) {
      console.warn(`[Save] write ${key} failed`, err);
    }
  }

  remove(key: string): void {
    window.localStorage.removeItem(this.prefix + key);
  }

  keys(): string[] {
    const out: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(this.prefix)) out.push(k.slice(this.prefix.length));
    }
    return out;
  }
}

export class MemorySaveAdapter implements ISaveAdapter {
  private store = new Map<string, string>();
  read<T>(key: string): T | null {
    const raw = this.store.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  }
  write<T>(key: string, value: T): void {
    this.store.set(key, JSON.stringify(value));
  }
  remove(key: string): void {
    this.store.delete(key);
  }
  keys(): string[] {
    return [...this.store.keys()];
  }
}
